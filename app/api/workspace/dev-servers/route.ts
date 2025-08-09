import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { WorkspaceService } from '@/lib/services/database'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { spawn, ChildProcess } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

// In-memory storage for dev server processes
const devServerProcesses = new Map<string, {
  process: ChildProcess
  config: DevServerConfig
  startTime: Date
  logs: string[]
}>()

interface DevServerConfig {
  id: string
  name: string
  projectPath: string
  port: number
  framework: 'vite' | 'next' | 'create-react-app'
  workspaceId: string
  status: 'running' | 'stopped' | 'starting' | 'error'
  url?: string
  pid?: number
}

// GET /api/workspace/dev-servers - Get all dev servers for workspace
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

    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    // Verify user has access to workspace
    const workspace = await WorkspaceService.findById(workspaceId, userId)
    if (!workspace) {
      throw ErrorHandler.notFound('Workspace not found', requestId)
    }

    // Get dev servers for this workspace
    const servers = Array.from(devServerProcesses.entries())
      .filter(([_, data]) => data.config.workspaceId === workspaceId)
      .map(([id, data]) => ({
        id,
        name: data.config.name,
        projectPath: data.config.projectPath,
        port: data.config.port,
        framework: data.config.framework,
        status: data.config.status,
        url: data.config.url,
        pid: data.config.pid,
        startTime: data.startTime,
        logs: data.logs.slice(-50), // Last 50 log entries
      }))

    return Response.json({
      success: true,
      servers,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// POST /api/workspace/dev-servers - Create, start, or stop dev servers
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const { workspaceId, action, serverId, config } = body

    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    // Verify user has access to workspace
    const workspace = await WorkspaceService.findById(workspaceId, userId)
    if (!workspace) {
      throw ErrorHandler.notFound('Workspace not found', requestId)
    }

    switch (action) {
      case 'create':
        return await createDevServer(workspaceId, config, requestId)
      
      case 'start':
        return await startDevServer(serverId, requestId)
      
      case 'stop':
        return await stopDevServer(serverId, requestId)
      
      default:
        throw ErrorHandler.badRequest('Invalid action', requestId)
    }
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

async function createDevServer(workspaceId: string, config: any, requestId?: string) {
  const { name, projectPath, port = 5173, framework = 'vite' } = config

  if (!name || !projectPath) {
    throw ErrorHandler.badRequest('Name and project path are required', requestId)
  }

  // Check if port is already in use
  const existingServer = Array.from(devServerProcesses.values())
    .find(data => data.config.port === port && data.config.status === 'running')

  if (existingServer) {
    throw ErrorHandler.badRequest(`Port ${port} is already in use`, requestId)
  }

  // Validate project path exists
  const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
  const fullProjectPath = path.resolve(workspacePath, projectPath)
  
  try {
    await fs.access(fullProjectPath)
  } catch {
    throw ErrorHandler.badRequest('Project path does not exist', requestId)
  }

  // Check if it's a valid React project
  const packageJsonPath = path.join(fullProjectPath, 'package.json')
  try {
    const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'))
    if (!packageJson.dependencies?.react && !packageJson.devDependencies?.react) {
      throw ErrorHandler.badRequest('Not a valid React project', requestId)
    }
  } catch {
    throw ErrorHandler.badRequest('Invalid or missing package.json', requestId)
  }

  const serverId = uuidv4()
  const serverConfig: DevServerConfig = {
    id: serverId,
    name,
    projectPath,
    port,
    framework,
    workspaceId,
    status: 'stopped',
  }

  // Store server config (in production, this would be in database)
  devServerProcesses.set(serverId, {
    process: null as any,
    config: serverConfig,
    startTime: new Date(),
    logs: [],
  })

  return Response.json({
    success: true,
    message: `Created development server: ${name}`,
    server: {
      id: serverId,
      ...serverConfig,
    },
  })
}

async function startDevServer(serverId: string, requestId?: string) {
  const serverData = devServerProcesses.get(serverId)
  if (!serverData) {
    throw ErrorHandler.notFound('Development server not found', requestId)
  }

  if (serverData.config.status === 'running') {
    return Response.json({
      success: true,
      message: 'Development server is already running',
      url: serverData.config.url,
      pid: serverData.config.pid,
    })
  }

  const { config } = serverData
  const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
  const fullProjectPath = path.resolve(workspacePath, config.projectPath)

  // Update status to starting
  config.status = 'starting'

  try {
    // Determine the command based on framework
    let command: string
    switch (config.framework) {
      case 'vite':
        command = `pnpm run dev --port ${config.port} --host`
        break
      case 'next':
        command = `pnpm run dev -p ${config.port}`
        break
      case 'create-react-app':
        command = `PORT=${config.port} pnpm start`
        break
      default:
        command = `pnpm run dev --port ${config.port}`
    }

    // Start the development server
    const child = spawn('sh', ['-c', command], {
      cwd: fullProjectPath,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PORT: config.port.toString(),
        HOST: '0.0.0.0',
      },
    })

    // Handle process output
    child.stdout?.on('data', (data) => {
      const log = data.toString()
      serverData.logs.push(`[STDOUT] ${log}`)
      console.log(`[Dev Server ${serverId}] ${log}`)
    })

    child.stderr?.on('data', (data) => {
      const log = data.toString()
      serverData.logs.push(`[STDERR] ${log}`)
      console.error(`[Dev Server ${serverId}] ${log}`)
    })

    child.on('close', (code) => {
      console.log(`[Dev Server ${serverId}] Process exited with code ${code}`)
      config.status = 'stopped'
      config.pid = undefined
      config.url = undefined
    })

    child.on('error', (error) => {
      console.error(`[Dev Server ${serverId}] Process error:`, error)
      config.status = 'error'
      serverData.logs.push(`[ERROR] ${error.message}`)
    })

    // Update server data
    serverData.process = child
    config.status = 'running'
    config.pid = child.pid
    config.url = `http://localhost:${config.port}`
    serverData.startTime = new Date()

    // Wait a moment to ensure server started
    await new Promise(resolve => setTimeout(resolve, 2000))

    return Response.json({
      success: true,
      message: `Development server started: ${config.name}`,
      url: config.url,
      pid: config.pid,
      port: config.port,
    })
  } catch (error) {
    config.status = 'error'
    throw ErrorHandler.internalError(
      `Failed to start development server: ${error instanceof Error ? error.message : 'Unknown error'}`,
      requestId
    )
  }
}

async function stopDevServer(serverId: string, requestId?: string) {
  const serverData = devServerProcesses.get(serverId)
  if (!serverData) {
    throw ErrorHandler.notFound('Development server not found', requestId)
  }

  const { config, process: childProcess } = serverData

  if (config.status !== 'running' || !childProcess || !config.pid) {
    return Response.json({
      success: true,
      message: 'Development server is not running',
    })
  }

  try {
    // Kill the process
    childProcess.kill('SIGTERM')
    
    // Wait for graceful shutdown, then force kill if needed
    setTimeout(() => {
      if (childProcess && !childProcess.killed) {
        childProcess.kill('SIGKILL')
      }
    }, 5000)

    // Update status
    config.status = 'stopped'
    config.pid = undefined
    config.url = undefined

    return Response.json({
      success: true,
      message: `Development server stopped: ${config.name}`,
    })
  } catch (error) {
    throw ErrorHandler.internalError(
      `Failed to stop development server: ${error instanceof Error ? error.message : 'Unknown error'}`,
      requestId
    )
  }
}

// DELETE /api/workspace/dev-servers - Remove dev server
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const { searchParams } = new URL(req.url)
    const serverId = searchParams.get('serverId')

    if (!serverId) {
      throw ErrorHandler.badRequest('Server ID is required')
    }

    // Stop server if running
    const serverData = devServerProcesses.get(serverId)
    if (serverData && serverData.config.status === 'running') {
      await stopDevServer(serverId)
    }

    // Remove from memory
    devServerProcesses.delete(serverId)

    return Response.json({
      success: true,
      message: 'Development server removed',
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}
