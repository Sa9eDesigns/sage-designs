import { spawn, ChildProcess } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import os from 'os'
import crypto from 'crypto'

export interface TerminalExecutionResult {
  output: string
  exitCode: number
  duration: number
  error?: string
}

export interface TerminalSession {
  id: string
  workspaceId: string
  userId: string
  workingDirectory: string
  environment: Record<string, string>
  createdAt: Date
  lastActivity: Date
}

export interface CommandOptions {
  workingDirectory?: string
  timeout?: number
  environment?: Record<string, string>
  input?: string
}

export class TerminalService {
  private static sessions = new Map<string, TerminalSession>()
  private static readonly SANDBOX_BASE = process.env.TERMINAL_SANDBOX_PATH || '/tmp/sage-sandbox'
  private static readonly MAX_OUTPUT_SIZE = 1024 * 1024 // 1MB
  private static readonly DEFAULT_TIMEOUT = 30000 // 30 seconds

  // Allowed commands for security
  private static readonly ALLOWED_COMMANDS = new Set([
    // File operations
    'ls', 'cat', 'head', 'tail', 'find', 'grep', 'wc', 'sort', 'uniq', 'cut',
    'file', 'stat', 'du', 'df', 'tree', 'less', 'more',
    
    // Text processing
    'awk', 'sed', 'tr', 'column', 'paste', 'join', 'comm', 'diff',
    
    // System info
    'pwd', 'whoami', 'id', 'date', 'uptime', 'uname', 'env', 'printenv',
    'ps', 'top', 'htop', 'free', 'lscpu', 'lsmem',
    
    // Development tools
    'git', 'npm', 'yarn', 'pnpm', 'node', 'python', 'python3', 'pip', 'pip3',
    'cargo', 'rustc', 'go', 'java', 'javac', 'mvn', 'gradle',
    'make', 'cmake', 'gcc', 'g++', 'clang', 'clang++',
    'docker', 'kubectl', 'helm',
    
    // Package managers
    'apt', 'yum', 'dnf', 'pacman', 'brew', 'snap',
    
    // Network tools (limited)
    'ping', 'curl', 'wget', 'dig', 'nslookup',
    
    // Archive tools
    'tar', 'gzip', 'gunzip', 'zip', 'unzip',
    
    // Text editors (view only)
    'nano', 'vim', 'emacs',
  ])

  // Dangerous patterns to block
  private static readonly DANGEROUS_PATTERNS = [
    /rm\s+-rf\s*\//, // rm -rf /
    /sudo\s+/, // sudo commands
    /su\s+/, // su commands
    /passwd/, // password changes
    /shutdown/, // system shutdown
    /reboot/, // system reboot
    /halt/, // system halt
    /init\s+/, // init commands
    /mkfs/, // filesystem formatting
    /fdisk/, // disk partitioning
    /mount/, // mounting filesystems
    /umount/, // unmounting filesystems
    /chmod\s+777/, // dangerous permissions
    /chown\s+root/, // ownership changes to root
    />\s*\/dev\//, // writing to device files
    /\/etc\/passwd/, // accessing password file
    /\/etc\/shadow/, // accessing shadow file
    /\/proc\//, // accessing proc filesystem (some exceptions allowed)
    /\/sys\//, // accessing sys filesystem
    /\|\s*sh/, // piping to shell
    /\|\s*bash/, // piping to bash
    /eval\s+/, // eval commands
    /exec\s+/, // exec commands
    /fork\s*\(/, // fork system calls
    /system\s*\(/, // system calls
  ]

  /**
   * Initialize sandbox environment
   */
  static async initializeSandbox(): Promise<void> {
    try {
      await fs.mkdir(this.SANDBOX_BASE, { recursive: true })
      
      // Set restrictive permissions
      await fs.chmod(this.SANDBOX_BASE, 0o755)
      
      console.log(`Terminal sandbox initialized at ${this.SANDBOX_BASE}`)
    } catch (error) {
      console.error('Failed to initialize terminal sandbox:', error)
      throw error
    }
  }

  /**
   * Create a new terminal session
   */
  static async createSession(workspaceId: string, userId: string): Promise<string> {
    const sessionId = crypto.randomUUID()
    const sessionDir = path.join(this.SANDBOX_BASE, sessionId)
    
    try {
      // Create session directory
      await fs.mkdir(sessionDir, { recursive: true })
      await fs.chmod(sessionDir, 0o755)
      
      // Create session
      const session: TerminalSession = {
        id: sessionId,
        workspaceId,
        userId,
        workingDirectory: sessionDir,
        environment: {
          HOME: sessionDir,
          USER: 'sandbox',
          PATH: '/usr/local/bin:/usr/bin:/bin',
          TERM: 'xterm-256color',
          SHELL: '/bin/bash',
        },
        createdAt: new Date(),
        lastActivity: new Date(),
      }
      
      this.sessions.set(sessionId, session)
      
      // Clean up old sessions
      this.cleanupOldSessions()
      
      return sessionId
    } catch (error) {
      console.error('Failed to create terminal session:', error)
      throw error
    }
  }

  /**
   * Execute command in session
   */
  static async executeCommand(
    sessionId: string,
    command: string,
    options: CommandOptions = {}
  ): Promise<TerminalExecutionResult> {
    const session = this.sessions.get(sessionId)
    if (!session) {
      throw new Error('Terminal session not found')
    }

    // Validate command
    const validationResult = this.validateCommand(command)
    if (!validationResult.valid) {
      throw new Error(`Command not allowed: ${validationResult.reason}`)
    }

    const startTime = Date.now()
    const timeout = options.timeout || this.DEFAULT_TIMEOUT
    const workingDirectory = options.workingDirectory || session.workingDirectory
    
    try {
      // Update session activity
      session.lastActivity = new Date()
      
      const result = await this.runCommand(command, {
        cwd: workingDirectory,
        timeout,
        env: { ...session.environment, ...options.environment },
        input: options.input,
      })
      
      return {
        ...result,
        duration: Date.now() - startTime,
      }
    } catch (error) {
      return {
        output: '',
        exitCode: 1,
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Validate command for security
   */
  private static validateCommand(command: string): { valid: boolean; reason?: string } {
    const trimmedCommand = command.trim()
    
    if (!trimmedCommand) {
      return { valid: false, reason: 'Empty command' }
    }

    // Check for dangerous patterns
    for (const pattern of this.DANGEROUS_PATTERNS) {
      if (pattern.test(trimmedCommand)) {
        return { valid: false, reason: 'Command contains dangerous pattern' }
      }
    }

    // Extract base command
    const commandParts = trimmedCommand.split(/\s+/)
    const baseCommand = commandParts[0]

    // Check if command is allowed
    if (!this.ALLOWED_COMMANDS.has(baseCommand)) {
      return { valid: false, reason: `Command '${baseCommand}' is not allowed` }
    }

    // Additional validation for specific commands
    if (baseCommand === 'rm' && commandParts.includes('-rf')) {
      // Allow rm -rf only for specific patterns
      const hasUnsafePath = commandParts.some(part => 
        part.startsWith('/') && !part.startsWith('/tmp/') && !part.startsWith(this.SANDBOX_BASE)
      )
      if (hasUnsafePath) {
        return { valid: false, reason: 'rm -rf with unsafe path' }
      }
    }

    if (baseCommand === 'curl' || baseCommand === 'wget') {
      // Block requests to internal networks
      const hasInternalUrl = commandParts.some(part => 
        /https?:\/\/(localhost|127\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(part)
      )
      if (hasInternalUrl) {
        return { valid: false, reason: 'Network requests to internal addresses not allowed' }
      }
    }

    return { valid: true }
  }

  /**
   * Run command with security restrictions
   */
  private static async runCommand(
    command: string,
    options: {
      cwd: string
      timeout: number
      env: Record<string, string>
      input?: string
    }
  ): Promise<{ output: string; exitCode: number }> {
    return new Promise((resolve, reject) => {
      let output = ''
      let errorOutput = ''
      let isTimedOut = false

      const child = spawn('bash', ['-c', command], {
        cwd: options.cwd,
        env: options.env,
        stdio: ['pipe', 'pipe', 'pipe'],
        detached: false,
      })

      // Set timeout
      const timeoutId = setTimeout(() => {
        isTimedOut = true
        child.kill('SIGTERM')
        
        // Force kill after 5 seconds
        setTimeout(() => {
          if (!child.killed) {
            child.kill('SIGKILL')
          }
        }, 5000)
      }, options.timeout)

      // Handle input
      if (options.input) {
        child.stdin?.write(options.input)
        child.stdin?.end()
      } else {
        child.stdin?.end()
      }

      // Collect output
      child.stdout?.on('data', (data) => {
        output += data.toString()
        
        // Prevent excessive output
        if (output.length > this.MAX_OUTPUT_SIZE) {
          child.kill('SIGTERM')
          output += '\n[Output truncated - size limit exceeded]'
        }
      })

      child.stderr?.on('data', (data) => {
        errorOutput += data.toString()
        
        // Prevent excessive error output
        if (errorOutput.length > this.MAX_OUTPUT_SIZE) {
          child.kill('SIGTERM')
          errorOutput += '\n[Error output truncated - size limit exceeded]'
        }
      })

      child.on('close', (code) => {
        clearTimeout(timeoutId)
        
        if (isTimedOut) {
          resolve({
            output: output + '\n[Command timed out]',
            exitCode: 124, // Standard timeout exit code
          })
        } else {
          resolve({
            output: output + (errorOutput ? '\n' + errorOutput : ''),
            exitCode: code || 0,
          })
        }
      })

      child.on('error', (error) => {
        clearTimeout(timeoutId)
        reject(error)
      })
    })
  }

  /**
   * Get session info
   */
  static getSession(sessionId: string): TerminalSession | undefined {
    return this.sessions.get(sessionId)
  }

  /**
   * Destroy session
   */
  static async destroySession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId)
    if (!session) {
      return
    }

    try {
      // Clean up session directory
      await fs.rm(session.workingDirectory, { recursive: true, force: true })
      this.sessions.delete(sessionId)
    } catch (error) {
      console.error('Failed to destroy terminal session:', error)
    }
  }

  /**
   * Clean up old sessions
   */
  private static cleanupOldSessions(): void {
    const now = Date.now()
    const maxAge = 24 * 60 * 60 * 1000 // 24 hours

    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastActivity.getTime() > maxAge) {
        this.destroySession(sessionId).catch(console.error)
      }
    }
  }

  /**
   * Get allowed commands list
   */
  static getAllowedCommands(): string[] {
    return Array.from(this.ALLOWED_COMMANDS).sort()
  }

  /**
   * Check if command is allowed
   */
  static isCommandAllowed(command: string): boolean {
    const baseCommand = command.trim().split(/\s+/)[0]
    return this.ALLOWED_COMMANDS.has(baseCommand)
  }
}
