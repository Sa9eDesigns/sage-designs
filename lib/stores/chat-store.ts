import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { SAGEUIMessage } from '@/lib/ai/types'

interface ChatState {
  // Chat management
  chats: Array<{
    id: string
    title: string
    messages: SAGEUIMessage[]
    workspaceId?: string
    createdAt: Date
    updatedAt: Date
  }>
  currentChatId: string | null
  
  // UI state
  isLoading: boolean
  isStreaming: boolean
  streamingMessageId: string | null
  
  // Agent state
  agentStatus: 'idle' | 'thinking' | 'executing' | 'error'
  currentStep: string | null
  executionProgress: {
    current: number
    total: number
    message: string
  } | null
  
  // Actions
  createChat: (workspaceId?: string) => string
  selectChat: (chatId: string) => void
  deleteChat: (chatId: string) => void
  updateChatTitle: (chatId: string, title: string) => void
  
  // Message actions
  addMessage: (chatId: string, message: SAGEUIMessage) => void
  updateMessage: (chatId: string, messageId: string, updates: Partial<SAGEUIMessage>) => void
  removeMessage: (chatId: string, messageId: string) => void
  clearMessages: (chatId: string) => void
  
  // Streaming actions
  startStreaming: (messageId: string) => void
  stopStreaming: () => void
  updateStreamingMessage: (content: string) => void
  
  // Agent actions
  setAgentStatus: (status: ChatState['agentStatus']) => void
  setCurrentStep: (step: string | null) => void
  setExecutionProgress: (progress: ChatState['executionProgress']) => void
  
  // Utility actions
  getCurrentChat: () => ChatState['chats'][0] | null
  getChatMessages: (chatId: string) => SAGEUIMessage[]
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // Initial state
      chats: [],
      currentChatId: null,
      isLoading: false,
      isStreaming: false,
      streamingMessageId: null,
      agentStatus: 'idle',
      currentStep: null,
      executionProgress: null,

      // Chat management actions
      createChat: (workspaceId?: string) => {
        const chatId = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const newChat = {
          id: chatId,
          title: 'New Chat',
          messages: [],
          workspaceId,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        
        set((state) => ({
          chats: [newChat, ...state.chats],
          currentChatId: chatId,
        }))
        
        return chatId
      },

      selectChat: (chatId: string) => {
        set({ currentChatId: chatId })
      },

      deleteChat: (chatId: string) => {
        set((state) => ({
          chats: state.chats.filter(chat => chat.id !== chatId),
          currentChatId: state.currentChatId === chatId ? null : state.currentChatId,
        }))
      },

      updateChatTitle: (chatId: string, title: string) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId
              ? { ...chat, title, updatedAt: new Date() }
              : chat
          ),
        }))
      },

      // Message actions
      addMessage: (chatId: string, message: SAGEUIMessage) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: [...chat.messages, message],
                  updatedAt: new Date(),
                }
              : chat
          ),
        }))
      },

      updateMessage: (chatId: string, messageId: string, updates: Partial<SAGEUIMessage>) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.map(msg =>
                    msg.id === messageId ? { ...msg, ...updates } : msg
                  ),
                  updatedAt: new Date(),
                }
              : chat
          ),
        }))
      },

      removeMessage: (chatId: string, messageId: string) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.filter(msg => msg.id !== messageId),
                  updatedAt: new Date(),
                }
              : chat
          ),
        }))
      },

      clearMessages: (chatId: string) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: [],
                  updatedAt: new Date(),
                }
              : chat
          ),
        }))
      },

      // Streaming actions
      startStreaming: (messageId: string) => {
        set({
          isStreaming: true,
          streamingMessageId: messageId,
          agentStatus: 'executing',
        })
      },

      stopStreaming: () => {
        set({
          isStreaming: false,
          streamingMessageId: null,
          agentStatus: 'idle',
          currentStep: null,
          executionProgress: null,
        })
      },

      updateStreamingMessage: (content: string) => {
        const { currentChatId, streamingMessageId } = get()
        if (currentChatId && streamingMessageId) {
          get().updateMessage(currentChatId, streamingMessageId, {
            parts: [{ type: 'text', text: content }],
          })
        }
      },

      // Agent actions
      setAgentStatus: (status: ChatState['agentStatus']) => {
        set({ agentStatus: status })
      },

      setCurrentStep: (step: string | null) => {
        set({ currentStep: step })
      },

      setExecutionProgress: (progress: ChatState['executionProgress']) => {
        set({ executionProgress: progress })
      },

      // Utility actions
      getCurrentChat: () => {
        const { chats, currentChatId } = get()
        return chats.find(chat => chat.id === currentChatId) || null
      },

      getChatMessages: (chatId: string) => {
        const { chats } = get()
        const chat = chats.find(c => c.id === chatId)
        return chat?.messages || []
      },
    }),
    {
      name: 'sage-chat-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        chats: state.chats,
        currentChatId: state.currentChatId,
      }),
    }
  )
)
