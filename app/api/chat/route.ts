import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { createAgent } from '@/lib/ai/agent'
import { db } from '@/lib/db'
import { convertToModelMessages } from 'ai'

export async function POST(req: NextRequest) {
  try {
    // Get user session
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    // Parse request body
    const { messages, workspaceId, options } = await req.json()

    // Validate input
    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid messages format', { status: 400 })
    }

    // Get user permissions for the workspace
    let permissions = ['read', 'write']
    if (workspaceId) {
      const membership = await db.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: session.user.id,
            workspaceId,
          },
        },
      })

      if (!membership) {
        return new Response('Workspace access denied', { status: 403 })
      }

      // Add permissions based on role
      if (membership.role === 'OWNER' || membership.role === 'ADMIN') {
        permissions.push('terminal', 'delete')
      } else if (membership.role === 'MEMBER') {
        permissions.push('terminal')
      }
    }

    // Create agent instance
    const agent = createAgent(
      session.user.id,
      workspaceId,
      permissions,
      {
        temperature: options?.temperature || 0.7,
        maxTokens: options?.maxTokens || 4096,
        context: {
          taskType: options?.taskType || 'chat',
        },
      }
    )

    // Get the last user message
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || lastMessage.role !== 'user') {
      return new Response('Last message must be from user', { status: 400 })
    }

    // Extract text content from the message
    const userMessage = lastMessage.parts
      ?.filter((part: any) => part.type === 'text')
      ?.map((part: any) => part.text)
      ?.join('\n') || ''

    if (!userMessage.trim()) {
      return new Response('Empty message content', { status: 400 })
    }

    // Execute agent with streaming
    const result = await agent.execute(userMessage, {
      maxSteps: options?.maxSteps || 10,
      streaming: true,
    })

    // Convert to UI message stream response
    return result.toUIMessageStreamResponse({
      // Add metadata to each message
      messageMetadata: ({ part }) => ({
        model: 'gemini-2.0-flash-exp',
        timestamp: Date.now(),
        workspaceId,
        tokenUsage: part.type === 'finish' ? part.totalUsage : undefined,
      }),

      // Handle streaming data
      onStreamData: (data) => {
        // Log streaming data for debugging
        console.log('[Chat API] Streaming data:', data.type)
      },

      // Handle errors gracefully
      onError: (error) => {
        console.error('[Chat API] Stream error:', error)
        return 'I encountered an error while processing your request. Please try again.'
      },

      // Handle completion
      onFinish: async ({ messages: responseMessages, usage }) => {
        try {
          // Save chat to database if this is a new conversation
          const chatId = options?.chatId || `chat_${Date.now()}`
          
          // Check if chat exists
          let chat = await db.chat.findUnique({
            where: { id: chatId },
          })

          // Create chat if it doesn't exist
          if (!chat) {
            chat = await db.chat.create({
              data: {
                id: chatId,
                title: generateChatTitle(userMessage),
                userId: session.user.id,
                workspaceId,
                settings: {
                  model: 'gemini-2.0-flash-exp',
                  temperature: options?.temperature || 0.7,
                  maxTokens: options?.maxTokens || 4096,
                },
              },
            })
          }

          // Save messages to database
          const messagesToSave = [
            // User message
            {
              chatId: chat.id,
              role: 'USER' as const,
              content: {
                parts: lastMessage.parts,
              },
              metadata: {
                timestamp: Date.now(),
                workspaceId,
              },
            },
            // Assistant messages
            ...responseMessages.map((msg: any) => ({
              chatId: chat.id,
              role: 'ASSISTANT' as const,
              content: {
                parts: msg.parts,
              },
              metadata: {
                model: 'gemini-2.0-flash-exp',
                timestamp: Date.now(),
                workspaceId,
                tokenUsage: usage,
              },
            })),
          ]

          await db.message.createMany({
            data: messagesToSave,
          })

          console.log(`[Chat API] Saved ${messagesToSave.length} messages to chat ${chat.id}`)
        } catch (error) {
          console.error('[Chat API] Failed to save messages:', error)
        }
      },
    })
  } catch (error) {
    console.error('[Chat API] Error:', error)
    
    if (error instanceof Error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
    
    return new Response('Internal server error', { status: 500 })
  }
}

// Helper function to generate chat titles
function generateChatTitle(userMessage: string): string {
  // Extract first meaningful words from the message
  const words = userMessage
    .trim()
    .split(/\s+/)
    .slice(0, 6)
    .join(' ')
  
  if (words.length > 50) {
    return words.substring(0, 47) + '...'
  }
  
  return words || 'New Chat'
}

// GET endpoint to retrieve chat history
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const chatId = searchParams.get('chatId')
    const workspaceId = searchParams.get('workspaceId')

    if (chatId) {
      // Get specific chat
      const chat = await db.chat.findUnique({
        where: { id: chatId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      })

      if (!chat || chat.userId !== session.user.id) {
        return new Response('Chat not found', { status: 404 })
      }

      return Response.json(chat)
    } else {
      // Get all chats for user/workspace
      const chats = await db.chat.findMany({
        where: {
          userId: session.user.id,
          ...(workspaceId && { workspaceId }),
        },
        include: {
          messages: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { updatedAt: 'desc' },
      })

      return Response.json(chats)
    }
  } catch (error) {
    console.error('[Chat API GET] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// DELETE endpoint to delete chats
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const chatId = searchParams.get('chatId')

    if (!chatId) {
      return new Response('Chat ID required', { status: 400 })
    }

    // Verify ownership
    const chat = await db.chat.findUnique({
      where: { id: chatId },
    })

    if (!chat || chat.userId !== session.user.id) {
      return new Response('Chat not found', { status: 404 })
    }

    // Delete chat and associated messages (cascade delete)
    await db.chat.delete({
      where: { id: chatId },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('[Chat API DELETE] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
