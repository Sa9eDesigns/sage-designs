import { tool } from 'ai'
import { z } from 'zod'
import { promises as fs } from 'fs'
import * as path from 'path'
import { ToolExecutionContext } from '../types'

type BufferEncoding = 'ascii' | 'utf8' | 'utf-8' | 'utf16le' | 'ucs2' | 'ucs-2' | 'base64' | 'base64url' | 'latin1' | 'binary' | 'hex'

export const fileSystemTool = tool({
  description: 'Perform file system operations including read, write, create, delete, and directory management',
  inputSchema: z.object({
    operation: z.enum(['read', 'write', 'create', 'delete', 'list', 'search', 'copy', 'move', 'mkdir']),
    path: z.string().describe('File or directory path relative to workspace'),
    content: z.string().optional().describe('Content for write/create operations'),
    options: z.object({
      recursive: z.boolean().default(false),
      encoding: z.string().default('utf8'),
      createDirs: z.boolean().default(true),
      backup: z.boolean().default(false),
      pattern: z.string().optional().describe('Search pattern for search operations'),
      destination: z.string().optional().describe('Destination path for copy/move operations'),
    }).optional(),
  }),
  execute: async ({ operation, path: filePath, content, options }, { experimental_context }) => {
    const context = experimental_context as ToolExecutionContext
    
    // Security: Ensure path is within workspace bounds
    const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
    const fullPath = path.resolve(workspacePath, filePath)
    
    if (!fullPath.startsWith(workspacePath)) {
      return {
        success: false,
        error: 'Path is outside workspace bounds',
        message: 'Access denied: Path must be within workspace',
      }
    }

    try {
      switch (operation) {
        case 'read':
          const encoding = (options?.encoding || 'utf8') as BufferEncoding
          const fileContent = await fs.readFile(fullPath, encoding)
          const stats = await fs.stat(fullPath)
          
          return {
            success: true,
            content: fileContent,
            path: filePath,
            size: stats.size,
            modified: stats.mtime.toISOString(),
            message: `Read file: ${filePath} (${stats.size} bytes)`,
          }

        case 'write':
          if (!content) {
            throw new Error('Content is required for write operation')
          }

          // Create backup if requested
          if (options?.backup) {
            try {
              const backupPath = `${fullPath}.backup.${Date.now()}`
              await fs.copyFile(fullPath, backupPath)
            } catch (error) {
              // File might not exist, continue
            }
          }

          // Create directories if needed
          if (options?.createDirs) {
            await fs.mkdir(path.dirname(fullPath), { recursive: true })
          }

          await fs.writeFile(fullPath, content, (options?.encoding || 'utf8') as BufferEncoding)
          const newStats = await fs.stat(fullPath)

          return {
            success: true,
            path: filePath,
            size: newStats.size,
            message: `Wrote ${newStats.size} bytes to ${filePath}`,
          }

        case 'create':
          if (!content) {
            throw new Error('Content is required for create operation')
          }

          // Check if file already exists
          try {
            await fs.access(fullPath)
            return {
              success: false,
              error: 'File already exists',
              message: `File ${filePath} already exists`,
            }
          } catch {
            // File doesn't exist, proceed with creation
          }

          // Create directories if needed
          if (options?.createDirs) {
            await fs.mkdir(path.dirname(fullPath), { recursive: true })
          }

          await fs.writeFile(fullPath, content, (options?.encoding || 'utf8') as BufferEncoding)
          const createStats = await fs.stat(fullPath)

          return {
            success: true,
            path: filePath,
            size: createStats.size,
            message: `Created file: ${filePath} (${createStats.size} bytes)`,
          }

        case 'delete':
          const deleteStats = await fs.stat(fullPath)
          
          if (deleteStats.isDirectory()) {
            await fs.rmdir(fullPath, { recursive: options?.recursive || false })
            return {
              success: true,
              path: filePath,
              message: `Deleted directory: ${filePath}`,
            }
          } else {
            await fs.unlink(fullPath)
            return {
              success: true,
              path: filePath,
              message: `Deleted file: ${filePath}`,
            }
          }

        case 'list':
          const entries = await fs.readdir(fullPath, { withFileTypes: true })
          const fileList = await Promise.all(
            entries.map(async (entry) => {
              const entryPath = path.join(fullPath, entry.name)
              const entryStats = await fs.stat(entryPath)
              
              return {
                name: entry.name,
                path: path.relative(workspacePath, entryPath),
                type: entry.isDirectory() ? 'directory' : 'file',
                size: entryStats.size,
                modified: entryStats.mtime.toISOString(),
              }
            })
          )

          return {
            success: true,
            path: filePath,
            files: fileList,
            count: fileList.length,
            message: `Listed ${fileList.length} items in ${filePath}`,
          }

        case 'search':
          if (!options?.pattern) {
            throw new Error('Search pattern is required')
          }

          const searchResults = await searchFiles(fullPath, options.pattern, options.recursive)

          return {
            success: true,
            path: filePath,
            pattern: options.pattern,
            results: searchResults,
            count: searchResults.length,
            message: `Found ${searchResults.length} matches for "${options.pattern}"`,
          }

        case 'copy':
          if (!options?.destination) {
            throw new Error('Destination path is required for copy operation')
          }

          const destPath = path.resolve(workspacePath, options.destination)
          
          if (!destPath.startsWith(workspacePath)) {
            throw new Error('Destination path is outside workspace bounds')
          }

          // Create destination directory if needed
          await fs.mkdir(path.dirname(destPath), { recursive: true })
          await fs.copyFile(fullPath, destPath)

          return {
            success: true,
            source: filePath,
            destination: options.destination,
            message: `Copied ${filePath} to ${options.destination}`,
          }

        case 'move':
          if (!options?.destination) {
            throw new Error('Destination path is required for move operation')
          }

          const moveDest = path.resolve(workspacePath, options.destination)
          
          if (!moveDest.startsWith(workspacePath)) {
            throw new Error('Destination path is outside workspace bounds')
          }

          // Create destination directory if needed
          await fs.mkdir(path.dirname(moveDest), { recursive: true })
          await fs.rename(fullPath, moveDest)

          return {
            success: true,
            source: filePath,
            destination: options.destination,
            message: `Moved ${filePath} to ${options.destination}`,
          }

        case 'mkdir':
          await fs.mkdir(fullPath, { recursive: options?.recursive || false })

          return {
            success: true,
            path: filePath,
            message: `Created directory: ${filePath}`,
          }

        default:
          throw new Error(`Unknown operation: ${operation}`)
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        message: `Failed to ${operation} ${filePath}`,
      }
    }
  },
})

// Helper function for file search
async function searchFiles(
  dirPath: string, 
  pattern: string, 
  recursive: boolean = false
): Promise<Array<{ path: string; matches: Array<{ line: number; content: string }> }>> {
  const results: Array<{ path: string; matches: Array<{ line: number; content: string }> }> = []
  
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    
    for (const entry of entries) {
      const entryPath = path.join(dirPath, entry.name)
      
      if (entry.isDirectory() && recursive) {
        const subResults = await searchFiles(entryPath, pattern, recursive)
        results.push(...subResults)
      } else if (entry.isFile()) {
        try {
          const content = await fs.readFile(entryPath, 'utf8')
          const lines = content.split('\n')
          const matches: Array<{ line: number; content: string }> = []
          
          lines.forEach((line, index) => {
            if (line.toLowerCase().includes(pattern.toLowerCase())) {
              matches.push({
                line: index + 1,
                content: line.trim(),
              })
            }
          })
          
          if (matches.length > 0) {
            results.push({
              path: entryPath,
              matches,
            })
          }
        } catch {
          // Skip files that can't be read as text
        }
      }
    }
  } catch (error) {
    // Skip directories that can't be read
  }
  
  return results
}
