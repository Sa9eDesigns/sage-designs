import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { TerminalService } from '@/lib/services/terminal'
import { TerminalService as DBTerminalService, WorkspaceService } from '@/lib/services/database'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { terminalCommandSchema, validateSchema } from '@/lib/validations/schemas'
import { db } from '@/lib/db'
import { spawn } from 'child_process'

// POST /api/terminal - Execute terminal command
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const validatedData = validateSchema(terminalCommandSchema, body)

    const { workspaceId } = body
    if (!workspaceId) {
      throw ErrorHandler.badRequest('Workspace ID is required', requestId)
    }

    // Check workspace access
    const workspace = await WorkspaceService.findById(workspaceId, userId)
    if (!workspace) {
      throw ErrorHandler.workspaceAccessDenied(requestId)
    }

    // Create or get terminal session
    const sessionId = await TerminalService.createSession(workspaceId, userId)

    // Execute command
    const result = await TerminalService.executeCommand(sessionId, validatedData.command, {
      workingDirectory: validatedData.workingDirectory,
      timeout: validatedData.timeout,
      environment: validatedData.environment,
      input: validatedData.input,
    })

    // Log command execution to database
    await DBTerminalService.createSession({
      workspaceId,
      userId,
      command: validatedData.command,
      workingDirectory: validatedData.workingDirectory,
      output: result.output,
      exitCode: result.exitCode,
      duration: result.duration,
    })

    return Response.json({
      success: true,
      data: result,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// GET /api/terminal - Get terminal session history
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('workspaceId')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!workspaceId) {
      return new Response('Workspace ID is required', { status: 400 })
    }

    // Check workspace access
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

    // Get terminal sessions
    const sessions = await db.terminalSession.findMany({
      where: { workspaceId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    return Response.json(sessions)
  } catch (error) {
    console.error('[Terminal History API] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// Helper function to sanitize commands
function sanitizeCommand(command: string): string | null {
  // Remove dangerous commands and patterns
  const dangerousPatterns = [
    /rm\s+-rf\s+\//, // rm -rf /
    /sudo\s+/, // sudo commands
    /su\s+/, // su commands
    /passwd/, // password changes
    /shutdown/, // system shutdown
    /reboot/, // system reboot
    /halt/, // system halt
    /init\s+/, // init commands
    /mkfs/, // filesystem formatting
    /dd\s+/, // disk operations
    /fdisk/, // disk partitioning
    /mount/, // mounting filesystems
    /umount/, // unmounting filesystems
    /chmod\s+777/, // dangerous permissions
    /chown\s+/, // ownership changes
    /curl.*\|\s*sh/, // piped curl to shell
    /wget.*\|\s*sh/, // piped wget to shell
    />\s*\/dev\//, // writing to device files
    /\/etc\//, // accessing system config
    /\/proc\//, // accessing proc filesystem
    /\/sys\//, // accessing sys filesystem
  ]

  const trimmedCommand = command.trim()
  
  // Check for dangerous patterns
  for (const pattern of dangerousPatterns) {
    if (pattern.test(trimmedCommand)) {
      return null
    }
  }

  // Only allow specific safe commands for now
  const allowedCommands = [
    'ls', 'pwd', 'echo', 'cat', 'head', 'tail', 'grep', 'find', 'wc',
    'sort', 'uniq', 'cut', 'awk', 'sed', 'date', 'whoami', 'id',
    'ps', 'top', 'df', 'du', 'free', 'uptime', 'uname',
    'git', 'npm', 'node', 'python', 'python3', 'pip', 'pip3',
    'yarn', 'pnpm', 'cargo', 'rustc', 'go', 'java', 'javac',
    'make', 'cmake', 'gcc', 'g++', 'clang',
  ]

  const commandParts = trimmedCommand.split(/\s+/)
  const baseCommand = commandParts[0]

  if (!allowedCommands.includes(baseCommand)) {
    return null
  }

  return trimmedCommand
}

// Helper function to execute command safely
function executeCommand(command: string, workingDirectory: string, timeout: number): Promise<{
  output: string
  exitCode: number
  duration: number
}> {
  return new Promise((resolve) => {
    const startTime = Date.now()
    let output = ''
    let exitCode = 0

    // Use a safe working directory
    const safeWorkingDir = workingDirectory.startsWith('/tmp/') ? workingDirectory : '/tmp'

    const child = spawn('sh', ['-c', command], {
      cwd: safeWorkingDir,
      env: {
        PATH: '/usr/local/bin:/usr/bin:/bin',
        HOME: '/tmp',
        USER: 'sandbox',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    // Set timeout
    const timeoutId = setTimeout(() => {
      child.kill('SIGTERM')
      output += '\n[Command timed out]'
      exitCode = 124 // timeout exit code
    }, timeout)

    // Collect output
    child.stdout?.on('data', (data) => {
      output += data.toString()
    })

    child.stderr?.on('data', (data) => {
      output += data.toString()
    })

    child.on('close', (code) => {
      clearTimeout(timeoutId)
      exitCode = code || 0
      const duration = Date.now() - startTime

      resolve({
        output: output.trim(),
        exitCode,
        duration,
      })
    })

    child.on('error', (error) => {
      clearTimeout(timeoutId)
      const duration = Date.now() - startTime

      resolve({
        output: `Error: ${error.message}`,
        exitCode: 1,
        duration,
      })
    })
  })
}
