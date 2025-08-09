import { useState, useCallback } from 'react'
import { useChat } from '@ai-sdk/react'

export interface WorkspaceAnalysis {
  workspaceId: string
  analysisType: string
  analysis: string
  metadata: {
    model: string
    timestamp: string
    tokenUsage?: any
  }
}

export interface WorkspaceSuggestions {
  workspaceId: string
  suggestionType: string
  suggestions: string[]
  timestamp: string
}

export interface UseWorkspaceAIOptions {
  workspaceId: string
  onError?: (error: Error) => void
  onSuccess?: (data: any) => void
}

export function useWorkspaceAI({ workspaceId, onError, onSuccess }: UseWorkspaceAIOptions) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [analysis, setAnalysis] = useState<WorkspaceAnalysis | null>(null)
  const [suggestions, setSuggestions] = useState<WorkspaceSuggestions | null>(null)

  // Use AI SDK's useChat for streaming workspace assistance
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading: isChatLoading,
    error: chatError,
    setMessages,
  } = useChat({
    api: '/api/workspace/ai',
    body: {
      workspaceId,
      streaming: true,
    },
    onError: (error) => {
      console.error('Workspace AI chat error:', error)
      onError?.(error)
    },
    onFinish: (message) => {
      console.log('Workspace AI response completed:', message)
      onSuccess?.(message)
    },
  })

  // Analyze workspace with AI
  const analyzeWorkspace = useCallback(async (analysisType: string = 'overview') => {
    if (!workspaceId) {
      const error = new Error('Workspace ID is required')
      onError?.(error)
      return null
    }

    setIsAnalyzing(true)
    try {
      const response = await fetch(`/api/workspace?id=${workspaceId}&type=${analysisType}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`)
      }

      const result = await response.json()
      if (result.success) {
        setAnalysis(result.data)
        onSuccess?.(result.data)
        return result.data
      } else {
        throw new Error(result.error || 'Analysis failed')
      }
    } catch (error) {
      console.error('Workspace analysis error:', error)
      onError?.(error as Error)
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }, [workspaceId, onError, onSuccess])

  // Get AI suggestions for workspace
  const getSuggestions = useCallback(async (suggestionType: string = 'general') => {
    if (!workspaceId) {
      const error = new Error('Workspace ID is required')
      onError?.(error)
      return null
    }

    setIsLoadingSuggestions(true)
    try {
      const response = await fetch(`/api/workspace/ai?workspaceId=${workspaceId}&type=${suggestionType}`)

      if (!response.ok) {
        throw new Error(`Failed to get suggestions: ${response.statusText}`)
      }

      const result = await response.json()
      if (result.success) {
        setSuggestions(result.data)
        onSuccess?.(result.data)
        return result.data
      } else {
        throw new Error(result.error || 'Failed to get suggestions')
      }
    } catch (error) {
      console.error('Workspace suggestions error:', error)
      onError?.(error as Error)
      return null
    } finally {
      setIsLoadingSuggestions(false)
    }
  }, [workspaceId, onError, onSuccess])

  // Send a specific query to workspace AI with action context
  const askWorkspaceAI = useCallback(async (
    query: string, 
    action?: 'organize' | 'generate' | 'analyze',
    streaming: boolean = true
  ) => {
    if (!workspaceId) {
      const error = new Error('Workspace ID is required')
      onError?.(error)
      return null
    }

    if (streaming) {
      // Use the chat hook for streaming responses
      const customSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        handleSubmit(e, {
          body: {
            workspaceId,
            action,
            streaming: true,
          }
        })
      }
      
      // Set the input and trigger submit
      handleInputChange({ target: { value: query } } as any)
      setTimeout(() => {
        const form = document.createElement('form')
        customSubmit({ preventDefault: () => {}, target: form } as any)
      }, 0)
      
      return null
    } else {
      // Use direct API call for non-streaming
      try {
        const response = await fetch('/api/workspace/ai', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            workspaceId,
            query,
            action,
            streaming: false,
          }),
        })

        if (!response.ok) {
          throw new Error(`AI request failed: ${response.statusText}`)
        }

        const result = await response.json()
        if (result.success) {
          onSuccess?.(result.data)
          return result.data
        } else {
          throw new Error(result.error || 'AI request failed')
        }
      } catch (error) {
        console.error('Workspace AI error:', error)
        onError?.(error as Error)
        return null
      }
    }
  }, [workspaceId, handleSubmit, handleInputChange, onError, onSuccess])

  // Clear chat history
  const clearChat = useCallback(() => {
    setMessages([])
  }, [setMessages])

  // Quick action helpers
  const organizeWorkspace = useCallback((query?: string) => {
    return askWorkspaceAI(
      query || 'Please help me organize this workspace for better structure and productivity.',
      'organize'
    )
  }, [askWorkspaceAI])

  const generateContent = useCallback((query: string) => {
    return askWorkspaceAI(query, 'generate')
  }, [askWorkspaceAI])

  const analyzeContent = useCallback((query?: string) => {
    return askWorkspaceAI(
      query || 'Please analyze this workspace and provide insights and recommendations.',
      'analyze'
    )
  }, [askWorkspaceAI])

  return {
    // State
    isAnalyzing,
    isLoadingSuggestions,
    isChatLoading,
    analysis,
    suggestions,
    messages,
    input,
    chatError,

    // Actions
    analyzeWorkspace,
    getSuggestions,
    askWorkspaceAI,
    clearChat,
    handleInputChange,
    handleSubmit,

    // Quick actions
    organizeWorkspace,
    generateContent,
    analyzeContent,

    // Utilities
    hasAnalysis: !!analysis,
    hasSuggestions: !!suggestions,
    hasMessages: messages.length > 0,
    isLoading: isAnalyzing || isLoadingSuggestions || isChatLoading,
  }
}

// Type exports for convenience
export type WorkspaceAIAction = 'organize' | 'generate' | 'analyze'
export type AnalysisType = 'overview' | 'files' | 'activity' | 'tasks'
export type SuggestionType = 'general' | 'organization' | 'productivity' | 'collaboration'
