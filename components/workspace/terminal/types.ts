export interface TerminalSession {
  id: string
  name: string
  cwd: string
  shell: string
  isActive: boolean
  isConnected: boolean
  pid?: number
  createdAt: Date
  lastActivity: Date
}

export interface TerminalCommand {
  id: string
  sessionId: string
  command: string
  args: string[]
  output: string
  error?: string
  exitCode: number
  startTime: Date
  endTime?: Date
  duration?: number
}

export interface TerminalHistory {
  commands: TerminalCommand[]
  currentIndex: number
  maxSize: number
}

export interface TerminalSettings {
  fontSize: number
  fontFamily: string
  theme: 'light' | 'dark' | 'auto'
  cursorStyle: 'block' | 'underline' | 'bar'
  cursorBlink: boolean
  scrollback: number
  bellSound: boolean
  allowTransparency: boolean
  shell: string
  startupCommand?: string
  environmentVariables: Record<string, string>
}

export interface TerminalTab {
  id: string
  session: TerminalSession
  isActive: boolean
  isPinned: boolean
  hasUnreadOutput: boolean
  title?: string
}

export interface TerminalProcess {
  pid: number
  command: string
  status: 'running' | 'stopped' | 'finished' | 'error'
  startTime: Date
  endTime?: Date
  memoryUsage?: number
  cpuUsage?: number
}

export interface TerminalProps {
  sessions?: TerminalSession[]
  activeSessionId?: string
  settings?: Partial<TerminalSettings>
  readOnly?: boolean
  maxSessions?: number
  className?: string
  onSessionCreate?: (session: TerminalSession) => void
  onSessionClose?: (sessionId: string) => void
  onSessionSelect?: (sessionId: string) => void
  onCommandExecute?: (sessionId: string, command: string) => void
  onCommandComplete?: (sessionId: string, command: TerminalCommand) => void
  onError?: (error: Error) => void
}

export interface TerminalEmulatorProps {
  session: TerminalSession
  settings: TerminalSettings
  readOnly?: boolean
  onCommandExecute?: (command: string) => void
  onOutput?: (output: string) => void
  onError?: (error: string) => void
  onResize?: (cols: number, rows: number) => void
}

export interface TerminalTabsProps {
  tabs: TerminalTab[]
  onTabSelect: (tabId: string) => void
  onTabClose: (tabId: string) => void
  onTabRename: (tabId: string, newName: string) => void
  onTabPin: (tabId: string, pinned: boolean) => void
  onTabCreate: () => void
  className?: string
}

export interface TerminalToolbarProps {
  session?: TerminalSession
  isConnected: boolean
  canExecute: boolean
  onClear: () => void
  onKill: () => void
  onRestart: () => void
  onSplit: () => void
  onSettings: () => void
  onFullscreen: () => void
  className?: string
}

export interface TerminalContextMenuAction {
  id: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  shortcut?: string
  separator?: boolean
  disabled?: boolean
  danger?: boolean
  handler: (sessionId: string) => void | Promise<void>
}

export interface TerminalSearchProps {
  isVisible: boolean
  query: string
  caseSensitive: boolean
  wholeWord: boolean
  regex: boolean
  onQueryChange: (query: string) => void
  onOptionsChange: (options: { caseSensitive: boolean; wholeWord: boolean; regex: boolean }) => void
  onNext: () => void
  onPrevious: () => void
  onClose: () => void
  className?: string
}

export interface TerminalProvider {
  createSession: (options?: Partial<TerminalSession>) => Promise<TerminalSession>
  closeSession: (sessionId: string) => Promise<void>
  executeCommand: (sessionId: string, command: string) => Promise<TerminalCommand>
  killProcess: (sessionId: string, signal?: string) => Promise<void>
  resizeTerminal: (sessionId: string, cols: number, rows: number) => Promise<void>
  getHistory: (sessionId: string) => Promise<TerminalCommand[]>
  clearHistory: (sessionId: string) => Promise<void>
  exportSession: (sessionId: string, format: 'text' | 'html' | 'json') => Promise<string>
}

export interface TerminalTheme {
  id: string
  name: string
  type: 'light' | 'dark'
  colors: {
    background: string
    foreground: string
    cursor: string
    selection: string
    black: string
    red: string
    green: string
    yellow: string
    blue: string
    magenta: string
    cyan: string
    white: string
    brightBlack: string
    brightRed: string
    brightGreen: string
    brightYellow: string
    brightBlue: string
    brightMagenta: string
    brightCyan: string
    brightWhite: string
  }
}

export interface TerminalKeyBinding {
  key: string
  modifiers: ('ctrl' | 'alt' | 'shift' | 'meta')[]
  action: string
  when?: string
}

export interface TerminalPlugin {
  id: string
  name: string
  version: string
  description: string
  activate: (terminal: any) => void
  deactivate: () => void
  commands?: any[]
  keybindings?: TerminalKeyBinding[]
}
