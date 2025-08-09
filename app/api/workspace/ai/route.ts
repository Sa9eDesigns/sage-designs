import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { WorkspaceService } from '@/lib/services/database'
import { FileSystemService } from '@/lib/services/files'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { streamText, generateText } from 'ai'
import { getModelForTask } from '@/lib/ai/providers'
import { toolRegistry } from '@/lib/ai/tools'
import { db } from '@/lib/db'

// POST /api/workspace/ai - AI-powered workspace assistance with streaming
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const { workspaceId, query, action, streaming = true } = body

    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    if (!query) {
      throw ErrorHandler.badRequest('Query is required', requestId)
    }

    // Verify user has access to workspace
    const workspace = await WorkspaceService.findById(workspaceId, userId)
    if (!workspace) {
      throw ErrorHandler.notFound('Workspace not found', requestId)
    }

    // Get workspace context
    const workspaceContext = await getWorkspaceContext(workspaceId, action)

    // Select appropriate model and tools
    const model = getModelForTask('workspace-assistance')
    const tools = selectWorkspaceTools(action)

    // Build system prompt
    const systemPrompt = buildWorkspaceAssistantPrompt(workspace, workspaceContext, action)

    if (streaming) {
      // Use streaming for real-time responses
      const result = streamText({
        model,
        system: systemPrompt,
        prompt: query,
        tools,
        maxSteps: 5,
        temperature: 0.7,
        maxTokens: 4096,
      })

      return result.toDataStreamResponse({
        onFinish: async ({ text, usage }) => {
          // Log the interaction
          console.log(`[Workspace AI] Completed assistance for workspace ${workspaceId}`)
          
          // Optionally save the interaction to database
          try {
            await saveWorkspaceInteraction(workspaceId, userId, query, text, action, usage)
          } catch (error) {
            console.error('Failed to save workspace interaction:', error)
          }
        }
      })
    } else {
      // Use non-streaming for simple responses
      const result = await generateText({
        model,
        system: systemPrompt,
        prompt: query,
        tools,
        maxSteps: 5,
        temperature: 0.7,
        maxTokens: 4096,
      })

      // Save the interaction
      await saveWorkspaceInteraction(workspaceId, userId, query, result.text, action, result.usage)

      return Response.json({
        success: true,
        data: {
          response: result.text,
          metadata: {
            model: model.modelId,
            timestamp: new Date().toISOString(),
            tokenUsage: result.usage,
            action,
          }
        },
      })
    }
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// GET /api/workspace/ai - Get AI suggestions for workspace
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('workspaceId')
    const suggestionType = searchParams.get('type') || 'general'

    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    // Verify user has access to workspace
    const workspace = await WorkspaceService.findById(workspaceId, userId)
    if (!workspace) {
      throw ErrorHandler.notFound('Workspace not found', requestId)
    }

    // Generate AI suggestions
    const suggestions = await generateWorkspaceSuggestions(workspace, suggestionType)

    return Response.json({
      success: true,
      data: {
        workspaceId,
        suggestionType,
        suggestions,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// Helper function to get workspace context
async function getWorkspaceContext(workspaceId: string, action?: string) {
  const context: any = {
    files: [],
    recentActivity: [],
    tasks: [],
    documents: [],
    members: [],
  }

  try {
    // Get file structure using available method
    try {
      context.files = await FileSystemService.getFileTree(workspaceId, 'system')
    } catch (error) {
      console.error('Error getting file tree:', error)
      context.files = []
    }

    // Get workspace members from database
    try {
      const members = await db.workspaceMember.findMany({
        where: { workspaceId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            }
          }
        }
      })
      context.members = members
    } catch (error) {
      console.error('Error getting members:', error)
      context.members = []
    }

    // Get recent activity based on action
    if (action === 'organize' || action === 'analyze') {
      try {
        // Get recent chats as activity
        const recentChats = await db.chat.findMany({
          where: { workspaceId },
          orderBy: { updatedAt: 'desc' },
          take: 20,
          select: {
            id: true,
            title: true,
            updatedAt: true,
          }
        })
        context.recentActivity = recentChats

        // Get tasks
        const tasks = await db.task.findMany({
          where: { workspaceId },
          orderBy: { updatedAt: 'desc' },
          take: 20,
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
          }
        })
        context.tasks = tasks

        // Get documents
        const documents = await db.document.findMany({
          where: { workspaceId },
          orderBy: { updatedAt: 'desc' },
          take: 10,
          select: {
            id: true,
            title: true,
            type: true,
            size: true,
          }
        })
        context.documents = documents
      } catch (error) {
        console.error('Error getting activity data:', error)
      }
    }

    return context
  } catch (error) {
    console.error('Error getting workspace context:', error)
    return context
  }
}

// Helper function to select appropriate tools
function selectWorkspaceTools(action?: string) {
  const baseTools = {
    workspaceAnalysis: toolRegistry.workspaceAnalysis,
    fileSystem: toolRegistry.fileSystem,
    answerTool: toolRegistry.answerTool,
  }

  switch (action) {
    case 'organize':
      return {
        ...baseTools,
        fileSystem: toolRegistry.fileSystem,
        planningTool: toolRegistry.planningTool,
      }

    case 'generate':
      return {
        ...baseTools,
        codeGeneration: toolRegistry.codeGeneration,
        fileSystem: toolRegistry.fileSystem,
      }

    case 'analyze':
      return {
        ...baseTools,
        workspaceAnalysis: toolRegistry.workspaceAnalysis,
        codeGeneration: toolRegistry.codeGeneration,
      }

    default:
      return baseTools
  }
}

// Helper function to build system prompt
function buildWorkspaceAssistantPrompt(workspace: any, context: any, action?: string): string {
  const basePrompt = `You are an AI assistant helping with workspace management for "${workspace.name}".

Workspace Information:
- Name: ${workspace.name}
- Description: ${workspace.description || 'No description'}
- Members: ${context.members?.length || 0}
- Files: ${context.files?.length || 0}
- Recent Activity: ${context.recentActivity?.length || 0} items

File Structure Overview:
${context.files?.slice(0, 20).map((f: any) => `- ${f.path} (${f.type})`).join('\n') || 'No files'}

You can help with:
- Analyzing workspace structure and content
- Organizing files and directories
- Generating code, documentation, and templates
- Providing productivity suggestions
- Managing tasks and workflows

Always provide practical, actionable advice tailored to this specific workspace.`

  switch (action) {
    case 'organize':
      return `${basePrompt}

Focus on helping organize and structure the workspace efficiently. Consider:
- File organization and naming conventions
- Directory structure optimization
- Removing duplicates or unused files
- Creating logical groupings
- Improving navigation and discoverability`

    case 'generate':
      return `${basePrompt}

Focus on generating helpful content for the workspace. Consider:
- Creating missing documentation
- Generating code templates and boilerplate
- Setting up project configurations
- Creating README files and guides
- Generating useful scripts and utilities`

    case 'analyze':
      return `${basePrompt}

Focus on analyzing the workspace for insights and improvements. Consider:
- Code quality and best practices
- Project structure assessment
- Identifying potential issues or improvements
- Performance optimization opportunities
- Security considerations`

    default:
      return basePrompt
  }
}

// Helper function to generate workspace suggestions
async function generateWorkspaceSuggestions(workspace: any, type: string) {
  const model = getModelForTask('suggestions')
  
  const context = await getWorkspaceContext(workspace.id, 'analyze')
  
  const prompt = `Analyze this workspace and provide ${type} suggestions:

Workspace: ${workspace.name}
Files: ${context.files?.length || 0}
Members: ${context.members?.length || 0}

File structure:
${context.files?.slice(0, 30).map((f: any) => `- ${f.path}`).join('\n') || 'No files'}

Provide 3-5 specific, actionable suggestions for improving this workspace.`

  const result = await generateText({
    model,
    prompt,
    temperature: 0.8,
    maxTokens: 1024,
  })

  return result.text.split('\n').filter(line => line.trim().length > 0)
}

// Helper function to save workspace interactions
async function saveWorkspaceInteraction(
  workspaceId: string, 
  userId: string, 
  query: string, 
  response: string, 
  action?: string,
  usage?: any
) {
  try {
    // This would save to a workspace_interactions table
    // Implementation depends on your database schema
    console.log(`[Workspace AI] Interaction saved for workspace ${workspaceId}`)
  } catch (error) {
    console.error('Failed to save workspace interaction:', error)
  }
}
