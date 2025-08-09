import { tool } from 'ai'
import { z } from 'zod'
import { spawn, exec } from 'child_process'
import { promisify } from 'util'
import { ToolExecutionContext } from '../types'

const execAsync = promisify(exec)

export const terminalTool = tool({
  description: 'Execute terminal commands and manage shell sessions',
  inputSchema: z.object({
    operation: z.enum(['execute', 'spawn', 'kill', 'list_processes', 'get_output']),
    command: z.string().optional().describe('Command to execute'),
    options: z.object({
      cwd: z.string().optional().describe('Working directory'),
      timeout: z.number().default(30000).describe('Timeout in milliseconds'),
      shell: z.string().default('/bin/bash').describe('Shell to use'),
      env: z.record(z.string(), z.string()).optional().describe('Environment variables'),
      interactive: z.boolean().default(false).describe('Whether to keep process alive'),
      processId: z.string().optional().describe('Process ID for operations'),
    }).optional(),
  }),
  execute: async ({ operation, command, options }, executionContext?: any) => {
    const context = executionContext?.context as ToolExecutionContext | undefined
    
    // Security: Check if user has terminal permissions
    if (!context.permissions.includes('terminal')) {
      return {
        success: false,
        error: 'Terminal access not permitted',
        message: 'User does not have terminal execution permissions',
      }
    }

    // Security: Validate command for dangerous operations
    if (command && isDangerousCommand(command)) {
      return {
        success: false,
        error: 'Dangerous command blocked',
        message: 'Command contains potentially dangerous operations',
      }
    }

    try {
      switch (operation) {
        case 'execute':
          if (!command) {
            throw new Error('Command is required for execute operation')
          }

          const workingDir = options?.cwd || process.env.WORKSPACE_PATH || process.cwd()
          const timeout = options?.timeout || 30000

          const { stdout, stderr } = await execAsync(command, {
            cwd: workingDir,
            timeout,
            env: { ...process.env, ...(options?.env as Record<string, string>) },
            maxBuffer: 1024 * 1024, // 1MB buffer
          })

          return {
            success: true,
            command,
            stdout: stdout.trim(),
            stderr: stderr.trim(),
            exitCode: 0,
            workingDirectory: workingDir,
            message: `Command executed successfully: ${command}`,
          }

        case 'spawn':
          if (!command) {
            throw new Error('Command is required for spawn operation')
          }

          const processId = `proc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          const [cmd, ...args] = command.split(' ')
          
          const childProcess = spawn(cmd, args, {
            cwd: options?.cwd || process.env.WORKSPACE_PATH || process.cwd(),
            env: { ...process.env, ...(options?.env as Record<string, string>) },
            stdio: ['pipe', 'pipe', 'pipe'],
          })

          // Store process reference (in a real implementation, you'd use a process manager)
          const processInfo = {
            id: processId,
            pid: childProcess.pid,
            command,
            startTime: new Date(),
            status: 'running',
            output: '',
            error: '',
          }

          // Collect output
          childProcess.stdout?.on('data', (data: Buffer) => {
            processInfo.output += data.toString()
          })

          childProcess.stderr?.on('data', (data: Buffer) => {
            processInfo.error += data.toString()
          })

          childProcess.on('close', (code) => {
            processInfo.status = code === 0 ? 'completed' : 'failed'
          })

          return {
            success: true,
            processId,
            pid: childProcess.pid,
            command,
            status: 'started',
            message: `Spawned process: ${command} (PID: ${childProcess.pid})`,
          }

        case 'kill':
          if (!options?.processId) {
            throw new Error('Process ID is required for kill operation')
          }

          // In a real implementation, you'd look up the process and kill it
          // For now, return a mock response
          return {
            success: true,
            processId: options.processId,
            message: `Killed process: ${options.processId}`,
          }

        case 'list_processes':
          // In a real implementation, you'd list active processes
          // For now, return a mock list
          const processes = [
            {
              id: 'proc_example',
              command: 'npm run dev',
              status: 'running',
              startTime: new Date(Date.now() - 60000).toISOString(),
              pid: 12345,
            },
          ]

          return {
            success: true,
            processes,
            count: processes.length,
            message: `Found ${processes.length} active processes`,
          }

        case 'get_output':
          if (!options?.processId) {
            throw new Error('Process ID is required for get_output operation')
          }

          // In a real implementation, you'd retrieve process output
          // For now, return mock output
          return {
            success: true,
            processId: options.processId,
            output: 'Mock process output...',
            error: '',
            status: 'running',
            message: `Retrieved output for process: ${options.processId}`,
          }

        default:
          throw new Error(`Unknown operation: ${operation}`)
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        command,
        exitCode: 1,
        message: `Failed to ${operation} command`,
      }
    }
  },
})

// Security function to check for dangerous commands
function isDangerousCommand(command: string): boolean {
  const dangerousPatterns = [
    /rm\s+-rf\s+\//, // rm -rf /
    /sudo\s+rm/, // sudo rm
    /mkfs/, // format filesystem
    /dd\s+if=/, // disk operations
    /:(){ :|:& };:/, // fork bomb
    /curl.*\|\s*sh/, // curl | sh
    /wget.*\|\s*sh/, // wget | sh
    /chmod\s+777/, // dangerous permissions
    /chown\s+root/, // ownership changes
    /passwd/, // password changes
    /userdel/, // user deletion
    /shutdown/, // system shutdown
    /reboot/, // system reboot
    /halt/, // system halt
    /init\s+0/, // shutdown
    /init\s+6/, // reboot
  ]

  return dangerousPatterns.some(pattern => pattern.test(command.toLowerCase()))
}

// Helper function to sanitize command output
function sanitizeOutput(output: string): string {
  // Remove ANSI escape codes
  return output.replace(/\x1b\[[0-9;]*m/g, '')
}

// Helper function to parse command and arguments
function parseCommand(command: string): { cmd: string; args: string[] } {
  const parts = command.trim().split(/\s+/)
  return {
    cmd: parts[0],
    args: parts.slice(1),
  }
}
