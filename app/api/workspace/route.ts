import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { WorkspaceService } from '@/lib/services/database'
import { FileSystemService } from '@/lib/services/files'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { workspaceCreateSchema, workspaceUpdateSchema, validateSchema } from '@/lib/validations/schemas'
import { generateText } from 'ai'
import { getModelForTask } from '@/lib/ai/providers'
import { db } from '@/lib/db'

// GET /api/workspace - Get user's workspaces
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const workspaces = await WorkspaceService.findUserWorkspaces(userId)

    return Response.json({
      success: true,
      data: workspaces,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// POST /api/workspace - Create new workspace
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const validatedData = validateSchema(workspaceCreateSchema, body)

    // Create workspace with the user as owner
    const workspace = await WorkspaceService.create({
      name: validatedData.name,
      description: validatedData.description,
      slug: validatedData.slug,
      ownerId: userId,
      isPublic: validatedData.isPublic,
    })

    // Initialize workspace file system
    await FileSystemService.initializeWorkspace(workspace.id)

    return Response.json({
      success: true,
      data: workspace,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// PUT /api/workspace - Update workspace
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const { id, ...updateData } = body

    if (!id) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    const validatedData = validateSchema(workspaceUpdateSchema, updateData)

    const workspace = await WorkspaceService.update(id, userId, validatedData)

    return Response.json({
      success: true,
      data: workspace,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// DELETE /api/workspace - Delete workspace
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('id')

    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    await WorkspaceService.delete(workspaceId, userId)

    return Response.json({
      success: true,
      message: 'Workspace deleted successfully',
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// PATCH /api/workspace - AI-powered workspace analysis
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('id')
    const analysisType = searchParams.get('type') || 'overview'

    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    // Verify user has access to workspace
    const workspace = await WorkspaceService.findById(workspaceId, userId)
    if (!workspace) {
      throw ErrorHandler.notFound('Workspace not found', requestId)
    }

    // Get workspace data for analysis
    const workspaceData = await gatherWorkspaceData(workspaceId, analysisType)

    // Use AI SDK to analyze workspace
    const model = getModelForTask('analysis')

    const analysisPrompt = buildAnalysisPrompt(analysisType, workspace, workspaceData)

    const result = await generateText({
      model,
      prompt: analysisPrompt,
      temperature: 0.3, // Lower temperature for more focused analysis
    })

    return Response.json({
      success: true,
      data: {
        workspaceId,
        analysisType,
        analysis: result.text,
        metadata: {
          model: model.modelId,
          timestamp: new Date().toISOString(),
          tokenUsage: result.usage,
        }
      },
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// Helper function to gather workspace data for analysis
async function gatherWorkspaceData(workspaceId: string, analysisType: string) {
  const data: any = {
    files: [],
    chats: [],
    tasks: [],
    documents: [],
  }

  try {
    // Get workspace files using the available method
    if (analysisType === 'overview' || analysisType === 'files') {
      try {
        data.files = await FileSystemService.getFileTree(workspaceId, 'system')
      } catch (error) {
        console.error('Error getting file tree:', error)
        data.files = []
      }
    }

    // Get recent chats from database directly
    if (analysisType === 'overview' || analysisType === 'activity') {
      try {
        const chats = await db.chat.findMany({
          where: { workspaceId },
          orderBy: { updatedAt: 'desc' },
          take: 10,
          select: {
            id: true,
            title: true,
            updatedAt: true,
            _count: {
              select: { messages: true }
            }
          }
        })
        data.chats = chats
      } catch (error) {
        console.error('Error getting chats:', error)
        data.chats = []
      }
    }

    // Get tasks from database directly
    if (analysisType === 'overview' || analysisType === 'tasks') {
      try {
        const tasks = await db.task.findMany({
          where: { workspaceId },
          orderBy: { updatedAt: 'desc' },
          take: 20,
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            updatedAt: true
          }
        })
        data.tasks = tasks
      } catch (error) {
        console.error('Error getting tasks:', error)
        data.tasks = []
      }
    }

    // Get documents from database directly
    if (analysisType === 'overview' || analysisType === 'documents') {
      try {
        const documents = await db.document.findMany({
          where: { workspaceId },
          orderBy: { updatedAt: 'desc' },
          take: 20,
          select: {
            id: true,
            title: true,
            type: true,
            size: true,
            updatedAt: true
          }
        })
        data.documents = documents
      } catch (error) {
        console.error('Error getting documents:', error)
        data.documents = []
      }
    }

    return data
  } catch (error) {
    console.error('Error gathering workspace data:', error)
    return data
  }
}

// Helper function to build analysis prompt
function buildAnalysisPrompt(analysisType: string, workspace: any, data: any): string {
  const baseContext = `
You are an AI assistant analyzing a workspace called "${workspace.name}".
${workspace.description ? `Description: ${workspace.description}` : ''}

Workspace Statistics:
- Files: ${data.files?.length || 0}
- Recent Chats: ${data.chats?.length || 0}
- Tasks: ${data.tasks?.length || 0}
- Documents: ${data.documents?.length || 0}
`

  switch (analysisType) {
    case 'overview':
      return `${baseContext}

Please provide a comprehensive overview of this workspace including:
1. Overall structure and organization
2. Key activities and patterns
3. Productivity insights
4. Recommendations for improvement
5. Potential areas of focus

File structure summary:
${data.files?.slice(0, 20).map((f: any) => `- ${f.path} (${f.type})`).join('\n') || 'No files found'}

Recent activity:
${data.chats?.slice(0, 5).map((c: any) => `- Chat: ${c.title}`).join('\n') || 'No recent chats'}

Tasks:
${data.tasks?.slice(0, 10).map((t: any) => `- ${t.title} (${t.status})`).join('\n') || 'No tasks found'}

Provide actionable insights and suggestions.`

    case 'files':
      return `${baseContext}

Analyze the file structure and organization of this workspace:

Files:
${data.files?.map((f: any) => `- ${f.path} (${f.type}, ${f.size || 0} bytes)`).join('\n') || 'No files found'}

Please provide:
1. File organization assessment
2. Potential improvements to structure
3. Missing file types or documentation
4. Recommendations for better organization`

    case 'activity':
      return `${baseContext}

Analyze the recent activity and usage patterns:

Recent Chats:
${data.chats?.map((c: any) => `- ${c.title} (${c.updatedAt})`).join('\n') || 'No recent chats'}

Please provide:
1. Activity patterns and trends
2. Collaboration insights
3. Usage recommendations
4. Potential workflow improvements`

    case 'tasks':
      return `${baseContext}

Analyze the task management and productivity:

Tasks:
${data.tasks?.map((t: any) => `- ${t.title} (${t.status}, Priority: ${t.priority || 'None'})`).join('\n') || 'No tasks found'}

Please provide:
1. Task completion patterns
2. Priority distribution analysis
3. Productivity recommendations
4. Task organization suggestions`

    default:
      return `${baseContext}

Please provide a general analysis of this workspace and suggestions for improvement.`
  }
}
