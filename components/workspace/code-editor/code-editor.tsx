'use client'

import { useState, useCallback, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Save, 
  RotateCcw, 
  Search, 
  Replace, 
  Settings, 
  Maximize2, 
  Minimize2,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEditor } from './hooks/use-editor'
import { EditorTabs } from './editor-tabs'
import { CodeFile, EditorSettings, EditorMarker, EditorPosition } from './types'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { toast } from 'sonner'

interface CodeEditorProps {
  className?: string
  readOnly?: boolean
  settings?: Partial<EditorSettings>
  onFileChange?: (fileId: string, content: string) => void
  onFileSave?: (fileId: string, content: string) => Promise<void>
}

export function CodeEditor({
  className,
  readOnly = false,
  settings = {},
  onFileChange,
  onFileSave,
}: CodeEditorProps) {
  const {
    openFiles,
    selectedFile,
    selectFile,
    closeFile,
    updateFileContent,
    markFileDirty,
    getOpenFile,
  } = useWorkspaceStore()

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [cursorPosition, setCursorPosition] = useState<EditorPosition>({ line: 1, column: 1 })
  const [markers, setMarkers] = useState<EditorMarker[]>([])
  const [pinnedTabs, setPinnedTabs] = useState<Set<string>>(new Set())

  const activeFile = selectedFile ? getOpenFile(selectedFile) : null
  const activeCodeFile: CodeFile | null = activeFile ? {
    id: activeFile.path,
    path: activeFile.path,
    name: activeFile.name,
    content: activeFile.content,
    language: activeFile.language,
    isDirty: activeFile.isDirty,
    isReadOnly: readOnly,
  } : null

  const { editorRef, view, isReady, error, actions } = useEditor(
    activeCodeFile,
    settings,
    useCallback((content: string) => {
      if (activeFile && content !== activeFile.content) {
        updateFileContent(activeFile.path, content)
        markFileDirty(activeFile.path, true)
        onFileChange?.(activeFile.path, content)
      }
    }, [activeFile, updateFileContent, markFileDirty, onFileChange]),
    setCursorPosition
  )

  // Convert open files to editor tabs
  const tabs = openFiles.map(file => ({
    id: file.path,
    file: {
      id: file.path,
      path: file.path,
      name: file.name,
      content: file.content,
      language: file.language,
      isDirty: file.isDirty,
    },
    isActive: file.path === selectedFile,
    isPinned: pinnedTabs.has(file.path),
    hasUnsavedChanges: file.isDirty,
  }))

  // Handle tab actions
  const handleTabSelect = useCallback((tabId: string) => {
    selectFile(tabId)
  }, [selectFile])

  const handleTabClose = useCallback((tabId: string) => {
    const file = getOpenFile(tabId)
    if (file?.isDirty) {
      // Show confirmation dialog for unsaved changes
      if (confirm(`${file.name} has unsaved changes. Close anyway?`)) {
        closeFile(tabId)
      }
    } else {
      closeFile(tabId)
    }
  }, [closeFile, getOpenFile])

  const handleTabPin = useCallback((tabId: string, pinned: boolean) => {
    setPinnedTabs(prev => {
      const newSet = new Set(prev)
      if (pinned) {
        newSet.add(tabId)
      } else {
        newSet.delete(tabId)
      }
      return newSet
    })
  }, [])

  const handleTabSave = useCallback(async (tabId: string) => {
    const file = getOpenFile(tabId)
    if (!file) return

    try {
      if (onFileSave) {
        await onFileSave(tabId, file.content)
      }
      markFileDirty(tabId, false)
      toast.success(`Saved ${file.name}`)
    } catch (error) {
      toast.error(`Failed to save ${file.name}`)
      console.error('Save error:', error)
    }
  }, [getOpenFile, onFileSave, markFileDirty])

  const handleTabRevert = useCallback((tabId: string) => {
    // Implement revert logic
    console.log('Revert tab:', tabId)
  }, [])

  const handleTabCloseOthers = useCallback((tabId: string) => {
    openFiles.forEach(file => {
      if (file.path !== tabId && !pinnedTabs.has(file.path)) {
        closeFile(file.path)
      }
    })
  }, [openFiles, pinnedTabs, closeFile])

  const handleTabCloseAll = useCallback(() => {
    openFiles.forEach(file => {
      if (!pinnedTabs.has(file.path)) {
        closeFile(file.path)
      }
    })
  }, [openFiles, pinnedTabs, closeFile])

  const handleTabCopyPath = useCallback((tabId: string) => {
    navigator.clipboard.writeText(tabId)
    toast.success('Path copied to clipboard')
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 's':
            e.preventDefault()
            if (activeFile) {
              handleTabSave(activeFile.path)
            }
            break
          case 'w':
            e.preventDefault()
            if (activeFile) {
              handleTabClose(activeFile.path)
            }
            break
          case 'f':
            e.preventDefault()
            // Implement find functionality
            break
          case 'h':
            e.preventDefault()
            // Implement find and replace functionality
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeFile, handleTabSave, handleTabClose])

  const errorCount = markers.filter(m => m.type === 'error').length
  const warningCount = markers.filter(m => m.type === 'warning').length

  return (
    <Card className={cn(
      'flex flex-col h-full overflow-hidden',
      isFullscreen && 'fixed inset-0 z-50',
      className
    )}>
      {/* Editor Tabs */}
      {tabs.length > 0 && (
        <EditorTabs
          tabs={tabs}
          onTabSelect={handleTabSelect}
          onTabClose={handleTabClose}
          onTabPin={handleTabPin}
          onTabSave={handleTabSave}
          onTabRevert={handleTabRevert}
          onTabCloseOthers={handleTabCloseOthers}
          onTabCloseAll={handleTabCloseAll}
          onTabCopyPath={handleTabCopyPath}
        />
      )}

      {/* Editor Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/20">
        <div className="flex items-center gap-2">
          {activeFile && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleTabSave(activeFile.path)}
                disabled={!activeFile.isDirty}
                className="h-7"
              >
                <Save className="h-3 w-3 mr-1" />
                Save
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleTabRevert(activeFile.path)}
                disabled={!activeFile.isDirty}
                className="h-7"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Revert
              </Button>
              
              <Separator orientation="vertical" className="h-4" />
            </>
          )}
          
          <Button variant="ghost" size="sm" className="h-7">
            <Search className="h-3 w-3 mr-1" />
            Find
          </Button>
          
          <Button variant="ghost" size="sm" className="h-7">
            <Replace className="h-3 w-3 mr-1" />
            Replace
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {/* Error/Warning indicators */}
          {errorCount > 0 && (
            <Badge variant="destructive" className="h-5 text-xs">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errorCount}
            </Badge>
          )}
          
          {warningCount > 0 && (
            <Badge variant="secondary" className="h-5 text-xs">
              <AlertCircle className="h-3 w-3 mr-1" />
              {warningCount}
            </Badge>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-7"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3 w-3" />
            ) : (
              <Maximize2 className="h-3 w-3" />
            )}
          </Button>
          
          <Button variant="ghost" size="sm" className="h-7">
            <Settings className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 relative overflow-hidden">
        {activeFile ? (
          <div className="h-full">
            {error ? (
              <div className="flex items-center justify-center h-full text-destructive">
                <AlertCircle className="h-8 w-8 mr-2" />
                <div>
                  <p className="font-medium">Editor Error</p>
                  <p className="text-sm">{error.message}</p>
                </div>
              </div>
            ) : (
              <div
                ref={editorRef}
                className="h-full w-full"
                aria-label={`Code editor for ${activeFile.name}`}
              />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No file selected</h3>
              <p className="text-sm">Open a file from the explorer to start editing</p>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      {activeFile && (
        <div className="flex items-center justify-between px-3 py-1 border-t bg-muted/20 text-xs">
          <div className="flex items-center gap-4">
            <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
            <span>{activeFile.language}</span>
            <span>{activeFile.isDirty ? 'Modified' : 'Saved'}</span>
          </div>
          
          <div className="flex items-center gap-2">
            {isReady ? (
              <Badge variant="outline" className="h-4 text-xs">
                <CheckCircle className="h-2 w-2 mr-1" />
                Ready
              </Badge>
            ) : (
              <Badge variant="secondary" className="h-4 text-xs">
                Loading...
              </Badge>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
