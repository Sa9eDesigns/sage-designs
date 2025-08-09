import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface FileNode {
  id: string
  name: string
  path: string
  type: 'file' | 'directory'
  size?: number
  modified?: string
  children?: FileNode[]
  isExpanded?: boolean
  isLoading?: boolean
}

interface Task {
  id: string
  title: string
  description?: string
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'CANCELLED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  assigneeId?: string
  dueDate?: string
  createdAt: string
  updatedAt: string
}

interface WorkspaceState {
  // Current workspace
  currentWorkspace: {
    id: string
    name: string
    description?: string
    slug: string
  } | null
  
  // File system
  fileTree: FileNode[]
  selectedFile: string | null
  openFiles: Array<{
    path: string
    name: string
    content: string
    language: string
    isDirty: boolean
  }>
  
  // Tasks
  tasks: Task[]
  selectedTask: string | null
  
  // Terminal
  terminals: Array<{
    id: string
    name: string
    cwd: string
    isActive: boolean
    history: Array<{
      command: string
      output: string
      timestamp: string
      exitCode: number
    }>
  }>
  activeTerminalId: string | null
  
  // Knowledge base
  documents: Array<{
    id: string
    title: string
    type: string
    size: number
    createdAt: string
    updatedAt: string
  }>
  
  // UI state
  sidebarCollapsed: boolean
  activePanel: 'files' | 'tasks' | 'terminal' | 'knowledge' | 'web' | 'chat'
  
  // Actions
  setCurrentWorkspace: (workspace: WorkspaceState['currentWorkspace']) => void
  
  // File system actions
  setFileTree: (tree: FileNode[]) => void
  updateFileNode: (path: string, updates: Partial<FileNode>) => void
  selectFile: (path: string | null) => void
  openFile: (file: { path: string; name: string; content: string; language: string }) => void
  closeFile: (path: string) => void
  updateFileContent: (path: string, content: string) => void
  markFileDirty: (path: string, isDirty: boolean) => void
  
  // Task actions
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
  deleteTask: (taskId: string) => void
  selectTask: (taskId: string | null) => void
  
  // Terminal actions
  addTerminal: (terminal: Omit<WorkspaceState['terminals'][0], 'id'>) => string
  removeTerminal: (terminalId: string) => void
  setActiveTerminal: (terminalId: string | null) => void
  addTerminalHistory: (terminalId: string, entry: WorkspaceState['terminals'][0]['history'][0]) => void
  
  // Knowledge base actions
  setDocuments: (documents: WorkspaceState['documents']) => void
  addDocument: (document: WorkspaceState['documents'][0]) => void
  removeDocument: (documentId: string) => void
  
  // UI actions
  setSidebarCollapsed: (collapsed: boolean) => void
  setActivePanel: (panel: WorkspaceState['activePanel']) => void
  
  // Utility actions
  getOpenFile: (path: string) => WorkspaceState['openFiles'][0] | null
  getTask: (taskId: string) => Task | null
  getTerminal: (terminalId: string) => WorkspaceState['terminals'][0] | null
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentWorkspace: null,
      fileTree: [],
      selectedFile: null,
      openFiles: [],
      tasks: [],
      selectedTask: null,
      terminals: [],
      activeTerminalId: null,
      documents: [],
      sidebarCollapsed: false,
      activePanel: 'files',

      // Workspace actions
      setCurrentWorkspace: (workspace) => {
        set({ currentWorkspace: workspace })
      },

      // File system actions
      setFileTree: (tree) => {
        set({ fileTree: tree })
      },

      updateFileNode: (path, updates) => {
        const updateNode = (nodes: FileNode[]): FileNode[] => {
          return nodes.map(node => {
            if (node.path === path) {
              return { ...node, ...updates }
            }
            if (node.children) {
              return { ...node, children: updateNode(node.children) }
            }
            return node
          })
        }
        
        set((state) => ({
          fileTree: updateNode(state.fileTree)
        }))
      },

      selectFile: (path) => {
        set({ selectedFile: path })
      },

      openFile: (file) => {
        set((state) => {
          const existingIndex = state.openFiles.findIndex(f => f.path === file.path)
          if (existingIndex >= 0) {
            // File already open, just select it
            return { selectedFile: file.path }
          }
          
          return {
            openFiles: [...state.openFiles, { ...file, isDirty: false }],
            selectedFile: file.path,
          }
        })
      },

      closeFile: (path) => {
        set((state) => ({
          openFiles: state.openFiles.filter(f => f.path !== path),
          selectedFile: state.selectedFile === path ? null : state.selectedFile,
        }))
      },

      updateFileContent: (path, content) => {
        set((state) => ({
          openFiles: state.openFiles.map(file =>
            file.path === path
              ? { ...file, content, isDirty: true }
              : file
          ),
        }))
      },

      markFileDirty: (path, isDirty) => {
        set((state) => ({
          openFiles: state.openFiles.map(file =>
            file.path === path
              ? { ...file, isDirty }
              : file
          ),
        }))
      },

      // Task actions
      setTasks: (tasks) => {
        set({ tasks })
      },

      addTask: (task) => {
        set((state) => ({
          tasks: [...state.tasks, task],
        }))
      },

      updateTask: (taskId, updates) => {
        set((state) => ({
          tasks: state.tasks.map(task =>
            task.id === taskId
              ? { ...task, ...updates, updatedAt: new Date().toISOString() }
              : task
          ),
        }))
      },

      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter(task => task.id !== taskId),
          selectedTask: state.selectedTask === taskId ? null : state.selectedTask,
        }))
      },

      selectTask: (taskId) => {
        set({ selectedTask: taskId })
      },

      // Terminal actions
      addTerminal: (terminal) => {
        const terminalId = `terminal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const newTerminal = { ...terminal, id: terminalId }
        
        set((state) => ({
          terminals: [...state.terminals, newTerminal],
          activeTerminalId: terminalId,
        }))
        
        return terminalId
      },

      removeTerminal: (terminalId) => {
        set((state) => ({
          terminals: state.terminals.filter(t => t.id !== terminalId),
          activeTerminalId: state.activeTerminalId === terminalId ? null : state.activeTerminalId,
        }))
      },

      setActiveTerminal: (terminalId) => {
        set({ activeTerminalId: terminalId })
      },

      addTerminalHistory: (terminalId, entry) => {
        set((state) => ({
          terminals: state.terminals.map(terminal =>
            terminal.id === terminalId
              ? { ...terminal, history: [...terminal.history, entry] }
              : terminal
          ),
        }))
      },

      // Knowledge base actions
      setDocuments: (documents) => {
        set({ documents })
      },

      addDocument: (document) => {
        set((state) => ({
          documents: [...state.documents, document],
        }))
      },

      removeDocument: (documentId) => {
        set((state) => ({
          documents: state.documents.filter(doc => doc.id !== documentId),
        }))
      },

      // UI actions
      setSidebarCollapsed: (collapsed) => {
        set({ sidebarCollapsed: collapsed })
      },

      setActivePanel: (panel) => {
        set({ activePanel: panel })
      },

      // Utility actions
      getOpenFile: (path) => {
        const { openFiles } = get()
        return openFiles.find(file => file.path === path) || null
      },

      getTask: (taskId) => {
        const { tasks } = get()
        return tasks.find(task => task.id === taskId) || null
      },

      getTerminal: (terminalId) => {
        const { terminals } = get()
        return terminals.find(terminal => terminal.id === terminalId) || null
      },
    }),
    {
      name: 'sage-workspace-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentWorkspace: state.currentWorkspace,
        openFiles: state.openFiles,
        sidebarCollapsed: state.sidebarCollapsed,
        activePanel: state.activePanel,
      }),
    }
  )
)
