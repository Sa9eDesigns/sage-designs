import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import { auth } from '@/auth'
import { WorkspaceService } from './database'

export interface CollaborationEvent {
  type: 'cursor' | 'selection' | 'edit' | 'presence' | 'chat' | 'file_change'
  userId: string
  workspaceId: string
  data: any
  timestamp: number
}

export interface UserPresence {
  userId: string
  name: string
  email: string
  image?: string
  cursor?: {
    line: number
    column: number
    file?: string
  }
  selection?: {
    start: { line: number; column: number }
    end: { line: number; column: number }
    file?: string
  }
  lastActivity: number
  status: 'online' | 'away' | 'busy'
}

export interface WorkspaceRoom {
  workspaceId: string
  users: Map<string, UserPresence>
  lastActivity: number
}

export class WebSocketService {
  private static io: SocketIOServer | null = null
  private static workspaceRooms = new Map<string, WorkspaceRoom>()
  private static userSockets = new Map<string, Set<string>>() // userId -> socketIds

  /**
   * Initialize WebSocket server
   */
  static initialize(httpServer: HTTPServer): void {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    })

    this.setupEventHandlers()
    this.startCleanupInterval()
    
    console.log('WebSocket server initialized')
  }

  /**
   * Setup socket event handlers
   */
  private static setupEventHandlers(): void {
    if (!this.io) return

    this.io.on('connection', async (socket) => {
      console.log(`Socket connected: ${socket.id}`)

      // Authenticate user
      const session = await this.authenticateSocket(socket)
      if (!session) {
        socket.disconnect()
        return
      }

      const userId = session.user.id
      
      // Track user socket
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set())
      }
      this.userSockets.get(userId)!.add(socket.id)

      // Handle workspace join
      socket.on('join_workspace', async (workspaceId: string) => {
        try {
          // Verify workspace access
          const workspace = await WorkspaceService.findById(workspaceId, userId)
          if (!workspace) {
            socket.emit('error', { message: 'Workspace access denied' })
            return
          }

          // Join workspace room
          socket.join(`workspace:${workspaceId}`)
          
          // Add user to workspace room
          this.addUserToWorkspace(workspaceId, {
            userId,
            name: session.user.name || 'Unknown',
            email: session.user.email || '',
            image: session.user.image,
            lastActivity: Date.now(),
            status: 'online',
          })

          // Notify others of user joining
          socket.to(`workspace:${workspaceId}`).emit('user_joined', {
            userId,
            name: session.user.name,
            email: session.user.email,
            image: session.user.image,
          })

          // Send current workspace state
          const room = this.workspaceRooms.get(workspaceId)
          if (room) {
            socket.emit('workspace_state', {
              users: Array.from(room.users.values()),
            })
          }

          console.log(`User ${userId} joined workspace ${workspaceId}`)
        } catch (error) {
          console.error('Error joining workspace:', error)
          socket.emit('error', { message: 'Failed to join workspace' })
        }
      })

      // Handle workspace leave
      socket.on('leave_workspace', (workspaceId: string) => {
        socket.leave(`workspace:${workspaceId}`)
        this.removeUserFromWorkspace(workspaceId, userId)
        
        socket.to(`workspace:${workspaceId}`).emit('user_left', { userId })
        console.log(`User ${userId} left workspace ${workspaceId}`)
      })

      // Handle cursor updates
      socket.on('cursor_update', (data: {
        workspaceId: string
        file: string
        line: number
        column: number
      }) => {
        this.updateUserPresence(data.workspaceId, userId, {
          cursor: {
            line: data.line,
            column: data.column,
            file: data.file,
          },
        })

        socket.to(`workspace:${data.workspaceId}`).emit('cursor_update', {
          userId,
          file: data.file,
          line: data.line,
          column: data.column,
        })
      })

      // Handle selection updates
      socket.on('selection_update', (data: {
        workspaceId: string
        file: string
        start: { line: number; column: number }
        end: { line: number; column: number }
      }) => {
        this.updateUserPresence(data.workspaceId, userId, {
          selection: {
            start: data.start,
            end: data.end,
            file: data.file,
          },
        })

        socket.to(`workspace:${data.workspaceId}`).emit('selection_update', {
          userId,
          file: data.file,
          start: data.start,
          end: data.end,
        })
      })

      // Handle file edits
      socket.on('file_edit', (data: {
        workspaceId: string
        file: string
        operation: 'insert' | 'delete' | 'replace'
        position: { line: number; column: number }
        content: string
        length?: number
      }) => {
        // Broadcast edit to other users
        socket.to(`workspace:${data.workspaceId}`).emit('file_edit', {
          userId,
          ...data,
          timestamp: Date.now(),
        })

        // Update user activity
        this.updateUserPresence(data.workspaceId, userId, {
          lastActivity: Date.now(),
        })
      })

      // Handle chat messages
      socket.on('chat_message', (data: {
        workspaceId: string
        message: string
        type?: 'text' | 'code' | 'file'
      }) => {
        const chatMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId,
          userName: session.user.name || 'Unknown',
          userImage: session.user.image,
          message: data.message,
          type: data.type || 'text',
          timestamp: Date.now(),
        }

        // Broadcast to workspace
        this.io!.to(`workspace:${data.workspaceId}`).emit('chat_message', chatMessage)
      })

      // Handle status updates
      socket.on('status_update', (data: {
        workspaceId: string
        status: 'online' | 'away' | 'busy'
      }) => {
        this.updateUserPresence(data.workspaceId, userId, {
          status: data.status,
          lastActivity: Date.now(),
        })

        socket.to(`workspace:${data.workspaceId}`).emit('status_update', {
          userId,
          status: data.status,
        })
      })

      // Handle file operations
      socket.on('file_operation', (data: {
        workspaceId: string
        operation: 'create' | 'delete' | 'rename' | 'move'
        path: string
        newPath?: string
        type: 'file' | 'directory'
      }) => {
        // Broadcast file operation to workspace
        socket.to(`workspace:${data.workspaceId}`).emit('file_operation', {
          userId,
          userName: session.user.name,
          ...data,
          timestamp: Date.now(),
        })
      })

      // Handle disconnect
      socket.on('disconnect', () => {
        console.log(`Socket disconnected: ${socket.id}`)
        
        // Remove socket from user tracking
        const userSocketSet = this.userSockets.get(userId)
        if (userSocketSet) {
          userSocketSet.delete(socket.id)
          if (userSocketSet.size === 0) {
            this.userSockets.delete(userId)
            
            // Remove user from all workspaces if no more sockets
            for (const [workspaceId, room] of this.workspaceRooms.entries()) {
              if (room.users.has(userId)) {
                room.users.delete(userId)
                socket.to(`workspace:${workspaceId}`).emit('user_left', { userId })
              }
            }
          }
        }
      })

      // Handle errors
      socket.on('error', (error) => {
        console.error(`Socket error for ${socket.id}:`, error)
      })
    })
  }

  /**
   * Authenticate socket connection
   */
  private static async authenticateSocket(socket: any): Promise<any> {
    try {
      // Get session from socket handshake
      const session = await getServerSession(authOptions)
      return session
    } catch (error) {
      console.error('Socket authentication failed:', error)
      return null
    }
  }

  /**
   * Add user to workspace room
   */
  private static addUserToWorkspace(workspaceId: string, user: UserPresence): void {
    if (!this.workspaceRooms.has(workspaceId)) {
      this.workspaceRooms.set(workspaceId, {
        workspaceId,
        users: new Map(),
        lastActivity: Date.now(),
      })
    }

    const room = this.workspaceRooms.get(workspaceId)!
    room.users.set(user.userId, user)
    room.lastActivity = Date.now()
  }

  /**
   * Remove user from workspace room
   */
  private static removeUserFromWorkspace(workspaceId: string, userId: string): void {
    const room = this.workspaceRooms.get(workspaceId)
    if (room) {
      room.users.delete(userId)
      
      // Remove empty rooms
      if (room.users.size === 0) {
        this.workspaceRooms.delete(workspaceId)
      }
    }
  }

  /**
   * Update user presence in workspace
   */
  private static updateUserPresence(
    workspaceId: string,
    userId: string,
    updates: Partial<UserPresence>
  ): void {
    const room = this.workspaceRooms.get(workspaceId)
    if (room && room.users.has(userId)) {
      const user = room.users.get(userId)!
      Object.assign(user, updates)
      room.lastActivity = Date.now()
    }
  }

  /**
   * Broadcast event to workspace
   */
  static broadcastToWorkspace(workspaceId: string, event: string, data: any): void {
    if (this.io) {
      this.io.to(`workspace:${workspaceId}`).emit(event, data)
    }
  }

  /**
   * Send event to specific user
   */
  static sendToUser(userId: string, event: string, data: any): void {
    if (this.io) {
      const userSocketSet = this.userSockets.get(userId)
      if (userSocketSet) {
        for (const socketId of userSocketSet) {
          this.io.to(socketId).emit(event, data)
        }
      }
    }
  }

  /**
   * Get workspace users
   */
  static getWorkspaceUsers(workspaceId: string): UserPresence[] {
    const room = this.workspaceRooms.get(workspaceId)
    return room ? Array.from(room.users.values()) : []
  }

  /**
   * Check if user is online
   */
  static isUserOnline(userId: string): boolean {
    return this.userSockets.has(userId)
  }

  /**
   * Start cleanup interval for inactive rooms
   */
  private static startCleanupInterval(): void {
    setInterval(() => {
      const now = Date.now()
      const maxInactivity = 30 * 60 * 1000 // 30 minutes

      for (const [workspaceId, room] of this.workspaceRooms.entries()) {
        if (now - room.lastActivity > maxInactivity) {
          this.workspaceRooms.delete(workspaceId)
          console.log(`Cleaned up inactive workspace room: ${workspaceId}`)
        }
      }
    }, 5 * 60 * 1000) // Run every 5 minutes
  }

  /**
   * Get server instance
   */
  static getIO(): SocketIOServer | null {
    return this.io
  }
}
