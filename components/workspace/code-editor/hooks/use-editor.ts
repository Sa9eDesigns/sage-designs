'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { EditorView } from '@codemirror/view'
import { EditorState, Extension } from '@codemirror/state'
import { basicSetup } from 'codemirror'
import { oneDark } from '@codemirror/theme-one-dark'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { useTheme } from 'next-themes'
import { CodeFile, EditorSettings, EditorMarker, EditorPosition } from '../types'

const DEFAULT_SETTINGS: EditorSettings = {
  theme: 'auto',
  fontSize: 14,
  fontFamily: 'JetBrains Mono, Consolas, Monaco, monospace',
  tabSize: 2,
  insertSpaces: true,
  wordWrap: false,
  lineNumbers: true,
  minimap: false,
  autoSave: true,
  autoSaveDelay: 1000,
  formatOnSave: false,
  formatOnType: false,
}

export function useEditor(
  file: CodeFile | null,
  settings: Partial<EditorSettings> = {},
  onContentChange?: (content: string) => void,
  onCursorChange?: (position: EditorPosition) => void
) {
  const { theme } = useTheme()
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const mergedSettings = { ...DEFAULT_SETTINGS, ...settings }

  // Get language extension based on file type
  const getLanguageExtension = useCallback((language: string): Extension => {
    switch (language.toLowerCase()) {
      case 'javascript':
      case 'typescript':
      case 'jsx':
      case 'tsx':
        return javascript({ jsx: true, typescript: language.includes('typescript') })
      case 'python':
        return python()
      default:
        return []
    }
  }, [])

  // Create editor extensions
  const createExtensions = useCallback((): Extension[] => {
    const extensions: Extension[] = [basicSetup]

    // Theme
    if (mergedSettings.theme === 'dark' || (mergedSettings.theme === 'auto' && theme === 'dark')) {
      extensions.push(oneDark)
    }

    // Language support
    if (file?.language) {
      extensions.push(getLanguageExtension(file.language))
    }

    // Editor settings
    extensions.push(
      EditorView.theme({
        '&': {
          fontSize: `${mergedSettings.fontSize}px`,
          fontFamily: mergedSettings.fontFamily,
        },
        '.cm-content': {
          padding: '16px',
          minHeight: '100%',
        },
        '.cm-focused': {
          outline: 'none',
        },
        '.cm-editor': {
          height: '100%',
        },
        '.cm-scroller': {
          fontFamily: mergedSettings.fontFamily,
        },
      })
    )

    // Content change listener
    if (onContentChange) {
      extensions.push(
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onContentChange(update.state.doc.toString())
          }
        })
      )
    }

    // Cursor position listener
    if (onCursorChange) {
      extensions.push(
        EditorView.updateListener.of((update) => {
          if (update.selectionSet) {
            const pos = update.state.selection.main.head
            const line = update.state.doc.lineAt(pos)
            onCursorChange({
              line: line.number,
              column: pos - line.from + 1,
            })
          }
        })
      )
    }

    return extensions
  }, [file, mergedSettings, theme, onContentChange, onCursorChange, getLanguageExtension])

  // Initialize editor
  useEffect(() => {
    if (!editorRef.current || !file) return

    try {
      const state = EditorState.create({
        doc: file.content,
        extensions: createExtensions(),
      })

      const view = new EditorView({
        state,
        parent: editorRef.current,
      })

      viewRef.current = view
      setIsReady(true)
      setError(null)

      return () => {
        view.destroy()
        viewRef.current = null
        setIsReady(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to initialize editor'))
      setIsReady(false)
    }
  }, [file, createExtensions])

  // Update content when file changes
  useEffect(() => {
    if (!viewRef.current || !file) return

    const currentContent = viewRef.current.state.doc.toString()
    if (currentContent !== file.content) {
      viewRef.current.dispatch({
        changes: {
          from: 0,
          to: viewRef.current.state.doc.length,
          insert: file.content,
        },
      })
    }
  }, [file?.content])

  // Editor actions
  const getContent = useCallback((): string => {
    return viewRef.current?.state.doc.toString() || ''
  }, [])

  const setContent = useCallback((content: string) => {
    if (!viewRef.current) return

    viewRef.current.dispatch({
      changes: {
        from: 0,
        to: viewRef.current.state.doc.length,
        insert: content,
      },
    })
  }, [])

  const insertText = useCallback((text: string, position?: EditorPosition) => {
    if (!viewRef.current) return

    let insertPos = viewRef.current.state.selection.main.head
    
    if (position) {
      const line = viewRef.current.state.doc.line(position.line)
      insertPos = line.from + position.column - 1
    }

    viewRef.current.dispatch({
      changes: { from: insertPos, insert: text },
      selection: { anchor: insertPos + text.length },
    })
  }, [])

  const focus = useCallback(() => {
    viewRef.current?.focus()
  }, [])

  const getCursorPosition = useCallback((): EditorPosition | null => {
    if (!viewRef.current) return null

    const pos = viewRef.current.state.selection.main.head
    const line = viewRef.current.state.doc.lineAt(pos)
    
    return {
      line: line.number,
      column: pos - line.from + 1,
    }
  }, [])

  const goToLine = useCallback((lineNumber: number, column: number = 1) => {
    if (!viewRef.current) return

    try {
      const line = viewRef.current.state.doc.line(lineNumber)
      const pos = Math.min(line.from + column - 1, line.to)
      
      viewRef.current.dispatch({
        selection: { anchor: pos },
        effects: EditorView.scrollIntoView(pos, { y: 'center' }),
      })
    } catch (err) {
      console.warn('Invalid line number:', lineNumber)
    }
  }, [])

  const formatDocument = useCallback(async () => {
    if (!viewRef.current || !file) return

    try {
      // This would integrate with a formatter service
      // For now, just a placeholder
      console.log('Format document:', file.language)
    } catch (err) {
      console.error('Format failed:', err)
    }
  }, [file])

  return {
    editorRef,
    view: viewRef.current,
    isReady,
    error,
    actions: {
      getContent,
      setContent,
      insertText,
      focus,
      getCursorPosition,
      goToLine,
      formatDocument,
    },
  }
}
