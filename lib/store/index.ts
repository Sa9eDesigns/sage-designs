import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { SAGEUIMessage, AgentConfig, WorkflowExecution } from '@/lib/ai/types'

// Main application state
interface AppState {
  // UI State
  sidebarOpen: boolean
  activeWorkspace: string | null
  activeChat: string | null
  activeTask: string | null
  theme: 'light' | 'dark' | 'system'
  
  // Chat State
  chats: Record<string, {
    id: string
    title: string
    messages: SAGEUIMessage[]
    isStreaming: boolean
    workspaceId?: string
  }>
  
  // Task State
  tasks: Record<string, {
    id: string
    title: string
    description?: string
    status: 'todo' | 'in_progress' | 'review' | 'done' | 'cancelled'
    priority: 'low' | 'medium' | 'high' | 'urgent'
    assignee?: string
    dueDate?: Date
    workspaceId?: string
    metadata?: Record<string, any>
  }>
  
  // Workspace State
  workspaces: Record<string, {
    id: string
    name: string
    description?: string
    files: Array<{
      path: string
      type: 'file' | 'directory'
      content?: string
      language?: string
      size?: number
      modified?: Date
    }>
    settings?: Record<string, any>
  }>
  
  // Knowledge Base State
  documents: Record<string, {
    id: string
    title: string
    content: string
    type: string
    workspaceId?: string
    metadata?: Record<string, any>
  }>
  
  // Terminal State
  terminals: Record<string, {
    id: string
    workingDirectory: string
    history: Array<{
      command: string
      output: string
      exitCode: number
      timestamp: Date
    }>
    isActive: boolean
  }>
  
  // Agent State
  agents: Record<string, {
    id: string
    name: string
    config: AgentConfig
    isActive: boolean
    workflows: WorkflowExecution[]
  }>
  
  // Notifications
  notifications: Array<{
    id: string
    type: 'info' | 'success' | 'warning' | 'error'
    title: string
    message: string
    timestamp: Date
    read: boolean
    action?: {
      label: string
      url: string
    }
  }>
}

interface AppActions {
  // UI Actions
  setSidebarOpen: (open: boolean) => void
  setActiveWorkspace: (workspaceId: string | null) => void
  setActiveChat: (chatId: string | null) => void
  setActiveTask: (taskId: string | null) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  
  // Chat Actions
  createChat: (chat: AppState['chats'][string]) => void
  updateChat: (chatId: string, updates: Partial<AppState['chats'][string]>) => void
  deleteChat: (chatId: string) => void
  addMessage: (chatId: string, message: SAGEUIMessage) => void
  updateMessage: (chatId: string, messageId: string, updates: Partial<SAGEUIMessage>) => void
  setChatStreaming: (chatId: string, isStreaming: boolean) => void
  
  // Task Actions
  createTask: (task: AppState['tasks'][string]) => void
  updateTask: (taskId: string, updates: Partial<AppState['tasks'][string]>) => void
  deleteTask: (taskId: string) => void
  
  // Workspace Actions
  createWorkspace: (workspace: AppState['workspaces'][string]) => void
  updateWorkspace: (workspaceId: string, updates: Partial<AppState['workspaces'][string]>) => void
  deleteWorkspace: (workspaceId: string) => void
  addFile: (workspaceId: string, file: AppState['workspaces'][string]['files'][0]) => void
  updateFile: (workspaceId: string, path: string, updates: Partial<AppState['workspaces'][string]['files'][0]>) => void
  deleteFile: (workspaceId: string, path: string) => void
  
  // Knowledge Base Actions
  addDocument: (document: AppState['documents'][string]) => void
  updateDocument: (documentId: string, updates: Partial<AppState['documents'][string]>) => void
  deleteDocument: (documentId: string) => void
  
  // Terminal Actions
  createTerminal: (terminal: AppState['terminals'][string]) => void
  updateTerminal: (terminalId: string, updates: Partial<AppState['terminals'][string]>) => void
  deleteTerminal: (terminalId: string) => void
  addTerminalCommand: (terminalId: string, command: AppState['terminals'][string]['history'][0]) => void
  
  // Agent Actions
  createAgent: (agent: AppState['agents'][string]) => void
  updateAgent: (agentId: string, updates: Partial<AppState['agents'][string]>) => void
  deleteAgent: (agentId: string) => void
  
  // Notification Actions
  addNotification: (notification: Omit<AppState['notifications'][0], 'id' | 'timestamp' | 'read'>) => void
  markNotificationRead: (notificationId: string) => void
  deleteNotification: (notificationId: string) => void
  clearNotifications: () => void
}

export const useAppStore = create<AppState & AppActions>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial State
        sidebarOpen: true,
        activeWorkspace: null,
        activeChat: null,
        activeTask: null,
        theme: 'system',
        chats: {},
        tasks: {},
        workspaces: {},
        documents: {},
        terminals: {},
        agents: {},
        notifications: [],
        
        // UI Actions
        setSidebarOpen: (open) => set((state) => {
          state.sidebarOpen = open
        }),
        
        setActiveWorkspace: (workspaceId) => set((state) => {
          state.activeWorkspace = workspaceId
        }),
        
        setActiveChat: (chatId) => set((state) => {
          state.activeChat = chatId
        }),
        
        setActiveTask: (taskId) => set((state) => {
          state.activeTask = taskId
        }),
        
        setTheme: (theme) => set((state) => {
          state.theme = theme
        }),
        
        // Chat Actions
        createChat: (chat) => set((state) => {
          state.chats[chat.id] = chat
        }),
        
        updateChat: (chatId, updates) => set((state) => {
          if (state.chats[chatId]) {
            Object.assign(state.chats[chatId], updates)
          }
        }),
        
        deleteChat: (chatId) => set((state) => {
          delete state.chats[chatId]
          if (state.activeChat === chatId) {
            state.activeChat = null
          }
        }),
        
        addMessage: (chatId, message) => set((state) => {
          if (state.chats[chatId]) {
            state.chats[chatId].messages.push(message)
          }
        }),
        
        updateMessage: (chatId, messageId, updates) => set((state) => {
          if (state.chats[chatId]) {
            const messageIndex = state.chats[chatId].messages.findIndex(m => m.id === messageId)
            if (messageIndex !== -1) {
              Object.assign(state.chats[chatId].messages[messageIndex], updates)
            }
          }
        }),
        
        setChatStreaming: (chatId, isStreaming) => set((state) => {
          if (state.chats[chatId]) {
            state.chats[chatId].isStreaming = isStreaming
          }
        }),
        
        // Task Actions
        createTask: (task) => set((state) => {
          state.tasks[task.id] = task
        }),
        
        updateTask: (taskId, updates) => set((state) => {
          if (state.tasks[taskId]) {
            Object.assign(state.tasks[taskId], updates)
          }
        }),
        
        deleteTask: (taskId) => set((state) => {
          delete state.tasks[taskId]
          if (state.activeTask === taskId) {
            state.activeTask = null
          }
        }),
        
        // Workspace Actions
        createWorkspace: (workspace) => set((state) => {
          state.workspaces[workspace.id] = workspace
        }),
        
        updateWorkspace: (workspaceId, updates) => set((state) => {
          if (state.workspaces[workspaceId]) {
            Object.assign(state.workspaces[workspaceId], updates)
          }
        }),
        
        deleteWorkspace: (workspaceId) => set((state) => {
          delete state.workspaces[workspaceId]
          if (state.activeWorkspace === workspaceId) {
            state.activeWorkspace = null
          }
        }),
        
        addFile: (workspaceId, file) => set((state) => {
          if (state.workspaces[workspaceId]) {
            state.workspaces[workspaceId].files.push(file)
          }
        }),
        
        updateFile: (workspaceId, path, updates) => set((state) => {
          if (state.workspaces[workspaceId]) {
            const fileIndex = state.workspaces[workspaceId].files.findIndex(f => f.path === path)
            if (fileIndex !== -1) {
              Object.assign(state.workspaces[workspaceId].files[fileIndex], updates)
            }
          }
        }),
        
        deleteFile: (workspaceId, path) => set((state) => {
          if (state.workspaces[workspaceId]) {
            state.workspaces[workspaceId].files = state.workspaces[workspaceId].files.filter(f => f.path !== path)
          }
        }),
        
        // Knowledge Base Actions
        addDocument: (document) => set((state) => {
          state.documents[document.id] = document
        }),
        
        updateDocument: (documentId, updates) => set((state) => {
          if (state.documents[documentId]) {
            Object.assign(state.documents[documentId], updates)
          }
        }),
        
        deleteDocument: (documentId) => set((state) => {
          delete state.documents[documentId]
        }),
        
        // Terminal Actions
        createTerminal: (terminal) => set((state) => {
          state.terminals[terminal.id] = terminal
        }),
        
        updateTerminal: (terminalId, updates) => set((state) => {
          if (state.terminals[terminalId]) {
            Object.assign(state.terminals[terminalId], updates)
          }
        }),
        
        deleteTerminal: (terminalId) => set((state) => {
          delete state.terminals[terminalId]
        }),
        
        addTerminalCommand: (terminalId, command) => set((state) => {
          if (state.terminals[terminalId]) {
            state.terminals[terminalId].history.push(command)
          }
        }),
        
        // Agent Actions
        createAgent: (agent) => set((state) => {
          state.agents[agent.id] = agent
        }),
        
        updateAgent: (agentId, updates) => set((state) => {
          if (state.agents[agentId]) {
            Object.assign(state.agents[agentId], updates)
          }
        }),
        
        deleteAgent: (agentId) => set((state) => {
          delete state.agents[agentId]
        }),
        
        // Notification Actions
        addNotification: (notification) => set((state) => {
          const id = Math.random().toString(36).substr(2, 9)
          state.notifications.unshift({
            ...notification,
            id,
            timestamp: new Date(),
            read: false,
          })
        }),
        
        markNotificationRead: (notificationId) => set((state) => {
          const notification = state.notifications.find(n => n.id === notificationId)
          if (notification) {
            notification.read = true
          }
        }),
        
        deleteNotification: (notificationId) => set((state) => {
          state.notifications = state.notifications.filter(n => n.id !== notificationId)
        }),
        
        clearNotifications: () => set((state) => {
          state.notifications = []
        }),
      })),
      {
        name: 'sage-app-store',
        partialize: (state) => ({
          theme: state.theme,
          sidebarOpen: state.sidebarOpen,
          workspaces: state.workspaces,
          // Don't persist sensitive data like messages or terminals
        }),
      }
    ),
    {
      name: 'sage-app-store',
    }
  )
)
