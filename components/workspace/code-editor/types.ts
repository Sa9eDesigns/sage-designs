import { Extension } from '@codemirror/state'
import { ViewUpdate } from '@codemirror/view'

export interface CodeFile {
  id: string
  path: string
  name: string
  content: string
  language: string
  isDirty: boolean
  isReadOnly?: boolean
  encoding?: string
  size?: number
  lastModified?: Date
}

export interface EditorTab {
  id: string
  file: CodeFile
  isActive: boolean
  isPinned?: boolean
  hasUnsavedChanges: boolean
}

export interface EditorPosition {
  line: number
  column: number
}

export interface EditorSelection {
  from: EditorPosition
  to: EditorPosition
}

export interface EditorMarker {
  id: string
  from: EditorPosition
  to: EditorPosition
  type: 'error' | 'warning' | 'info' | 'highlight'
  message?: string
  severity?: 'low' | 'medium' | 'high' | 'critical'
}

export interface EditorSettings {
  theme: 'light' | 'dark' | 'auto'
  fontSize: number
  fontFamily: string
  tabSize: number
  insertSpaces: boolean
  wordWrap: boolean
  lineNumbers: boolean
  minimap: boolean
  autoSave: boolean
  autoSaveDelay: number
  formatOnSave: boolean
  formatOnType: boolean
}

export interface EditorAction {
  id: string
  label: string
  keybinding?: string
  icon?: React.ComponentType<{ className?: string }>
  handler: (editor: any) => void | Promise<void>
  when?: (editor: any) => boolean
}

export interface CodeEditorProps {
  files: CodeFile[]
  activeFileId?: string
  settings?: Partial<EditorSettings>
  markers?: EditorMarker[]
  actions?: EditorAction[]
  extensions?: Extension[]
  readOnly?: boolean
  className?: string
  onFileChange?: (fileId: string, content: string) => void
  onFileSelect?: (fileId: string) => void
  onFileClose?: (fileId: string) => void
  onFileSave?: (fileId: string, content: string) => void
  onCursorChange?: (position: EditorPosition) => void
  onSelectionChange?: (selection: EditorSelection) => void
  onError?: (error: Error) => void
}

export interface EditorContextValue {
  files: CodeFile[]
  activeFile: CodeFile | null
  settings: EditorSettings
  markers: EditorMarker[]
  actions: EditorAction[]
  openFile: (file: CodeFile) => void
  closeFile: (fileId: string) => void
  saveFile: (fileId: string) => Promise<void>
  updateFileContent: (fileId: string, content: string) => void
  setActiveFile: (fileId: string) => void
  addMarker: (marker: EditorMarker) => void
  removeMarker: (markerId: string) => void
  executeAction: (actionId: string) => void
  updateSettings: (settings: Partial<EditorSettings>) => void
}

export interface LanguageSupport {
  id: string
  name: string
  extensions: string[]
  mimeTypes: string[]
  codemirrorMode: () => Promise<Extension>
  formatter?: (code: string) => Promise<string>
  linter?: (code: string) => Promise<EditorMarker[]>
  autocomplete?: (context: any) => Promise<any[]>
}

export interface EditorCommand {
  id: string
  title: string
  category: string
  keybinding?: string
  when?: string
  handler: (editor: any, ...args: any[]) => void | Promise<void>
}

export interface EditorTheme {
  id: string
  name: string
  type: 'light' | 'dark'
  colors: Record<string, string>
  codemirrorTheme: Extension
}

export interface FileSystemProvider {
  readFile: (path: string) => Promise<string>
  writeFile: (path: string, content: string) => Promise<void>
  deleteFile: (path: string) => Promise<void>
  createFile: (path: string, content?: string) => Promise<void>
  renameFile: (oldPath: string, newPath: string) => Promise<void>
  exists: (path: string) => Promise<boolean>
  stat: (path: string) => Promise<{ size: number; mtime: Date; isDirectory: boolean }>
}
