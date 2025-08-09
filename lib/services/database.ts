import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

// User Service
export class UserService {
  static async findById(id: string) {
    return await db.user.findUnique({
      where: { id },
      include: {
        accounts: true,
        workspaces: {
          include: {
            workspace: true,
          },
        },
      },
    })
  }

  static async findByEmail(email: string) {
    return await db.user.findUnique({
      where: { email },
    })
  }

  static async updateProfile(userId: string, data: {
    name?: string
    bio?: string
    location?: string
    website?: string
    github?: string
    twitter?: string
    company?: string
    jobRole?: string
  }) {
    return await db.user.update({
      where: { id: userId },
      data,
    })
  }

  static async updatePreferences(userId: string, preferences: any) {
    return await db.user.update({
      where: { id: userId },
      data: { preferences },
    })
  }

  static async getPreferences(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { preferences: true },
    })
    return user?.preferences || {}
  }
}

// Workspace Service
export class WorkspaceService {
  static async findById(id: string, userId: string) {
    return await db.workspace.findFirst({
      where: {
        id,
        members: {
          some: { userId },
        },
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        },
        _count: {
          select: {
            chats: true,
            tasks: true,
            files: true,
            documents: true,
          },
        },
      },
    })
  }

  static async findBySlug(slug: string, userId: string) {
    return await db.workspace.findFirst({
      where: {
        slug,
        members: {
          some: { userId },
        },
      },
      include: {
        owner: true,
        members: {
          include: {
            user: true,
          },
        },
      },
    })
  }

  static async findUserWorkspaces(userId: string) {
    return await db.workspace.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
        },
        _count: {
          select: {
            chats: true,
            tasks: true,
            files: true,
            documents: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })
  }

  static async create(data: {
    name: string
    description?: string
    slug: string
    ownerId: string
    isPublic?: boolean
  }) {
    return await db.workspace.create({
      data: {
        ...data,
        members: {
          create: {
            userId: data.ownerId,
            role: 'OWNER',
          },
        },
      },
      include: {
        owner: true,
        members: {
          include: {
            user: true,
          },
        },
      },
    })
  }

  static async update(id: string, userId: string, data: {
    name?: string
    description?: string
    slug?: string
    settings?: any
  }) {
    // Check if user has permission to update
    const membership = await db.workspaceMember.findFirst({
      where: {
        workspaceId: id,
        userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
    })

    if (!membership) {
      throw new Error('Insufficient permissions')
    }

    return await db.workspace.update({
      where: { id },
      data,
    })
  }

  static async delete(id: string, userId: string) {
    // Only owner can delete workspace
    const workspace = await db.workspace.findFirst({
      where: { id, ownerId: userId },
    })

    if (!workspace) {
      throw new Error('Only workspace owner can delete workspace')
    }

    return await db.workspace.delete({
      where: { id },
    })
  }

  static async addMember(workspaceId: string, userId: string, role: 'ADMIN' | 'MEMBER' | 'VIEWER' = 'MEMBER') {
    return await db.workspaceMember.create({
      data: {
        workspaceId,
        userId,
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async removeMember(workspaceId: string, userId: string, requesterId: string) {
    // Check if requester has permission
    const requesterMembership = await db.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: requesterId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
    })

    if (!requesterMembership) {
      throw new Error('Insufficient permissions')
    }

    return await db.workspaceMember.delete({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
    })
  }

  static async updateMemberRole(
    workspaceId: string,
    userId: string,
    role: 'ADMIN' | 'MEMBER' | 'VIEWER',
    requesterId: string
  ) {
    // Check if requester has permission
    const requesterMembership = await db.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: requesterId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
    })

    if (!requesterMembership) {
      throw new Error('Insufficient permissions')
    }

    return await db.workspaceMember.update({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
      data: { role },
    })
  }
}

// Chat Service
export class ChatService {
  static async findById(id: string, userId: string) {
    return await db.chat.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        workspace: true,
      },
    })
  }

  static async findUserChats(userId: string, workspaceId?: string) {
    return await db.chat.findMany({
      where: {
        userId,
        ...(workspaceId && { workspaceId }),
      },
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
        workspace: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })
  }

  static async create(data: {
    title?: string
    userId: string
    workspaceId?: string
    settings?: any
  }) {
    return await db.chat.create({
      data,
    })
  }

  static async update(id: string, userId: string, data: {
    title?: string
    settings?: any
  }) {
    return await db.chat.update({
      where: {
        id,
        userId,
      },
      data,
    })
  }

  static async delete(id: string, userId: string) {
    return await db.chat.delete({
      where: {
        id,
        userId,
      },
    })
  }

  static async addMessage(data: {
    chatId: string
    role: 'USER' | 'ASSISTANT' | 'SYSTEM' | 'TOOL'
    content: any
    metadata?: any
  }) {
    return await db.message.create({
      data,
    })
  }

  static async addMessages(messages: Array<{
    chatId: string
    role: 'USER' | 'ASSISTANT' | 'SYSTEM' | 'TOOL'
    content: any
    metadata?: any
  }>) {
    return await db.message.createMany({
      data: messages,
    })
  }
}

// Task Service
export class TaskService {
  static async findById(id: string, userId: string) {
    return await db.task.findFirst({
      where: {
        id,
        workspace: {
          members: {
            some: { userId },
          },
        },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        attachments: true,
        _count: {
          select: {
            comments: true,
            attachments: true,
          },
        },
      },
    })
  }

  static async findWorkspaceTasks(workspaceId: string, userId: string, filters?: {
    status?: string
    assigneeId?: string
    priority?: string
  }) {
    // Check workspace access
    const membership = await db.workspaceMember.findFirst({
      where: { workspaceId, userId },
    })

    if (!membership) {
      throw new Error('Workspace access denied')
    }

    const where: any = { workspaceId }

    if (filters?.status) {
      where.status = filters.status
    }
    if (filters?.assigneeId) {
      where.assigneeId = filters.assigneeId
    }
    if (filters?.priority) {
      where.priority = filters.priority
    }

    return await db.task.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: {
            comments: true,
            attachments: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    })
  }

  static async create(data: {
    title: string
    description?: string
    status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'CANCELLED'
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
    workspaceId: string
    userId: string
    assigneeId?: string
    dueDate?: Date
    tags?: string[]
  }) {
    return await db.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status || 'TODO',
        priority: data.priority || 'MEDIUM',
        workspaceId: data.workspaceId,
        userId: data.userId,
        assigneeId: data.assigneeId,
        dueDate: data.dueDate,
        tags: data.tags || [],
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async update(id: string, userId: string, data: {
    title?: string
    description?: string
    status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'CANCELLED'
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
    assigneeId?: string
    dueDate?: Date
    tags?: string[]
  }) {
    // Check if user has access to the task
    const task = await db.task.findFirst({
      where: {
        id,
        workspace: {
          members: {
            some: { userId },
          },
        },
      },
    })

    if (!task) {
      throw new Error('Task not found or access denied')
    }

    return await db.task.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async delete(id: string, userId: string) {
    // Check if user has permission to delete
    const task = await db.task.findFirst({
      where: {
        id,
        OR: [
          { userId }, // Task creator
          {
            workspace: {
              members: {
                some: {
                  userId,
                  role: { in: ['OWNER', 'ADMIN'] },
                },
              },
            },
          },
        ],
      },
    })

    if (!task) {
      throw new Error('Task not found or insufficient permissions')
    }

    return await db.task.delete({
      where: { id },
    })
  }

  static async addComment(taskId: string, userId: string, content: string) {
    return await db.taskComment.create({
      data: {
        taskId,
        userId,
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }
}

// File Service
export class FileService {
  static async findByPath(workspaceId: string, path: string, userId: string) {
    // Check workspace access
    const membership = await db.workspaceMember.findFirst({
      where: { workspaceId, userId },
    })

    if (!membership) {
      throw new Error('Workspace access denied')
    }

    return await db.file.findFirst({
      where: { workspaceId, path },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async findWorkspaceFiles(workspaceId: string, userId: string) {
    // Check workspace access
    const membership = await db.workspaceMember.findFirst({
      where: { workspaceId, userId },
    })

    if (!membership) {
      throw new Error('Workspace access denied')
    }

    return await db.file.findMany({
      where: { workspaceId },
      select: {
        id: true,
        name: true,
        path: true,
        type: true,
        size: true,
        mimeType: true,
        createdAt: true,
        updatedAt: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: [
        { type: 'asc' }, // Directories first
        { name: 'asc' },
      ],
    })
  }

  static async create(data: {
    name: string
    path: string
    type: 'FILE' | 'DIRECTORY'
    content?: string
    mimeType?: string
    workspaceId: string
    userId: string
  }) {
    const size = data.content ? Buffer.byteLength(data.content, 'utf8') : 0

    return await db.file.create({
      data: {
        name: data.name,
        path: data.path,
        type: data.type,
        content: data.content,
        size,
        mimeType: data.mimeType,
        workspaceId: data.workspaceId,
        createdById: data.userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async update(id: string, userId: string, data: {
    name?: string
    content?: string
    mimeType?: string
  }) {
    const updateData: any = { updatedById: userId }

    if (data.name) updateData.name = data.name
    if (data.content !== undefined) {
      updateData.content = data.content
      updateData.size = Buffer.byteLength(data.content, 'utf8')
    }
    if (data.mimeType) updateData.mimeType = data.mimeType

    return await db.file.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        updatedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async delete(id: string, userId: string) {
    // Check if user has access to the file
    const file = await db.file.findFirst({
      where: {
        id,
        workspace: {
          members: {
            some: { userId },
          },
        },
      },
    })

    if (!file) {
      throw new Error('File not found or access denied')
    }

    // Delete file and any children (for directories)
    return await db.file.deleteMany({
      where: {
        workspaceId: file.workspaceId,
        OR: [
          { id },
          { path: { startsWith: file.path + '/' } },
        ],
      },
    })
  }
}

// Document Service
export class DocumentService {
  static async findById(id: string, userId: string) {
    return await db.document.findFirst({
      where: {
        id,
        workspace: {
          members: {
            some: { userId },
          },
        },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async findWorkspaceDocuments(workspaceId: string, userId: string, options?: {
    query?: string
    type?: string
    limit?: number
    offset?: number
  }) {
    // Check workspace access
    const membership = await db.workspaceMember.findFirst({
      where: { workspaceId, userId },
    })

    if (!membership) {
      throw new Error('Workspace access denied')
    }

    const where: any = { workspaceId }

    if (options?.type) {
      where.type = options.type
    }

    if (options?.query) {
      where.OR = [
        { title: { contains: options.query, mode: 'insensitive' } },
        { content: { contains: options.query, mode: 'insensitive' } },
        { tags: { has: options.query } },
      ]
    }

    const [documents, total] = await Promise.all([
      db.document.findMany({
        where,
        select: {
          id: true,
          title: true,
          type: true,
          size: true,
          tags: true,
          createdAt: true,
          updatedAt: true,
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        take: options?.limit || 50,
        skip: options?.offset || 0,
      }),
      db.document.count({ where }),
    ])

    return { documents, total }
  }

  static async create(data: {
    title: string
    content: string
    type?: 'DOCUMENT' | 'NOTE' | 'REFERENCE' | 'TEMPLATE'
    tags?: string[]
    workspaceId: string
    userId: string
  }) {
    const size = Buffer.byteLength(data.content, 'utf8')

    return await db.document.create({
      data: {
        title: data.title,
        content: data.content,
        type: data.type || 'DOCUMENT',
        size,
        tags: data.tags || [],
        workspaceId: data.workspaceId,
        createdById: data.userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async update(id: string, userId: string, data: {
    title?: string
    content?: string
    type?: 'DOCUMENT' | 'NOTE' | 'REFERENCE' | 'TEMPLATE'
    tags?: string[]
  }) {
    // Check if user has access to the document
    const document = await db.document.findFirst({
      where: {
        id,
        workspace: {
          members: {
            some: { userId },
          },
        },
      },
    })

    if (!document) {
      throw new Error('Document not found or access denied')
    }

    const updateData: any = {}
    if (data.title) updateData.title = data.title
    if (data.content !== undefined) {
      updateData.content = data.content
      updateData.size = Buffer.byteLength(data.content, 'utf8')
    }
    if (data.type) updateData.type = data.type
    if (data.tags) updateData.tags = data.tags

    return await db.document.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async delete(id: string, userId: string) {
    // Check if user has permission to delete
    const document = await db.document.findFirst({
      where: {
        id,
        OR: [
          { createdById: userId }, // Document creator
          {
            workspace: {
              members: {
                some: {
                  userId,
                  role: { in: ['OWNER', 'ADMIN'] },
                },
              },
            },
          },
        ],
      },
    })

    if (!document) {
      throw new Error('Document not found or insufficient permissions')
    }

    return await db.document.delete({
      where: { id },
    })
  }

  static async search(workspaceId: string, userId: string, query: string, filters?: {
    type?: string
    tags?: string[]
    createdBy?: string
    dateRange?: { start: Date; end: Date }
  }) {
    // Check workspace access
    const membership = await db.workspaceMember.findFirst({
      where: { workspaceId, userId },
    })

    if (!membership) {
      throw new Error('Workspace access denied')
    }

    const where: any = {
      workspaceId,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ],
    }

    if (filters?.type) {
      where.type = filters.type
    }

    if (filters?.tags && filters.tags.length > 0) {
      where.tags = { hasSome: filters.tags }
    }

    if (filters?.createdBy) {
      where.createdById = filters.createdBy
    }

    if (filters?.dateRange) {
      where.createdAt = {
        gte: filters.dateRange.start,
        lte: filters.dateRange.end,
      }
    }

    return await db.document.findMany({
      where,
      select: {
        id: true,
        title: true,
        type: true,
        size: true,
        tags: true,
        createdAt: true,
        updatedAt: true,
        content: true, // Include for snippet generation
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })
  }
}

// Terminal Service
export class TerminalService {
  static async createSession(data: {
    workspaceId: string
    userId: string
    command: string
    workingDirectory?: string
    output: string
    exitCode: number
    duration?: number
  }) {
    return await db.terminalSession.create({
      data: {
        workspaceId: data.workspaceId,
        userId: data.userId,
        command: data.command,
        workingDirectory: data.workingDirectory || '/',
        output: data.output,
        exitCode: data.exitCode,
        duration: data.duration,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })
  }

  static async getWorkspaceHistory(workspaceId: string, userId: string, options?: {
    limit?: number
    offset?: number
  }) {
    // Check workspace access
    const membership = await db.workspaceMember.findFirst({
      where: { workspaceId, userId },
    })

    if (!membership) {
      throw new Error('Workspace access denied')
    }

    return await db.terminalSession.findMany({
      where: { workspaceId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: options?.limit || 50,
      skip: options?.offset || 0,
    })
  }
}
