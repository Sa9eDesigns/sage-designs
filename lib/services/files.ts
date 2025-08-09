import { promises as fs } from 'fs'
import path from 'path'
import crypto from 'crypto'
import { FileService as DBFileService } from './database'

export interface FileSystemItem {
  id: string
  name: string
  path: string
  type: 'file' | 'directory'
  size: number
  mimeType?: string
  content?: string
  children?: FileSystemItem[]
  createdAt: Date
  updatedAt: Date
  permissions: {
    read: boolean
    write: boolean
    execute: boolean
  }
}

export interface FileUploadOptions {
  workspaceId: string
  userId: string
  targetPath: string
  overwrite?: boolean
}

export interface FileSearchOptions {
  workspaceId: string
  query: string
  fileTypes?: string[]
  maxResults?: number
}

export class FileSystemService {
  private static readonly WORKSPACE_BASE = process.env.WORKSPACE_FILES_PATH || '/tmp/sage-workspaces'
  private static readonly MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
  private static readonly ALLOWED_EXTENSIONS = new Set([
    // Text files
    '.txt', '.md', '.markdown', '.rst', '.log',
    
    // Code files
    '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte',
    '.py', '.rb', '.php', '.go', '.rs', '.java', '.kt',
    '.c', '.cpp', '.cc', '.cxx', '.h', '.hpp',
    '.cs', '.vb', '.fs', '.scala', '.clj', '.hs',
    '.swift', '.dart', '.lua', '.perl', '.r',
    
    // Web files
    '.html', '.htm', '.css', '.scss', '.sass', '.less',
    '.xml', '.svg', '.json', '.yaml', '.yml', '.toml',
    
    // Config files
    '.env', '.gitignore', '.dockerignore', '.editorconfig',
    '.prettierrc', '.eslintrc', '.babelrc', '.tsconfig',
    
    // Documentation
    '.pdf', '.doc', '.docx', '.rtf',
    
    // Images
    '.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.ico',
    
    // Archives
    '.zip', '.tar', '.gz', '.bz2', '.xz',
  ])

  /**
   * Initialize workspace file system
   */
  static async initializeWorkspace(workspaceId: string): Promise<void> {
    const workspacePath = this.getWorkspacePath(workspaceId)
    
    try {
      await fs.mkdir(workspacePath, { recursive: true })
      await fs.chmod(workspacePath, 0o755)
      
      // Create default directories
      const defaultDirs = ['src', 'docs', 'assets', 'tests']
      for (const dir of defaultDirs) {
        const dirPath = path.join(workspacePath, dir)
        await fs.mkdir(dirPath, { recursive: true })
      }
      
      // Create welcome file
      const welcomeContent = `# Welcome to your SAGE Designs Workspace

This is your collaborative development environment. You can:

- 📝 Create and edit files
- 🤖 Get AI assistance with coding
- 👥 Collaborate with your team
- 🔍 Search and browse the web
- ⚡ Run terminal commands

## Getting Started

1. Explore the file structure in the sidebar
2. Create new files and folders
3. Start a conversation with the AI assistant
4. Invite team members to collaborate

Happy coding! 🚀
`
      
      await this.writeFile(workspaceId, 'README.md', welcomeContent, 'system')
      
      console.log(`Workspace file system initialized: ${workspaceId}`)
    } catch (error) {
      console.error('Failed to initialize workspace file system:', error)
      throw error
    }
  }

  /**
   * Get workspace file tree
   */
  static async getFileTree(workspaceId: string, userId: string): Promise<FileSystemItem[]> {
    const workspacePath = this.getWorkspacePath(workspaceId)
    
    try {
      return await this.buildFileTree(workspacePath, workspacePath, workspaceId, userId)
    } catch (error) {
      console.error('Failed to get file tree:', error)
      throw error
    }
  }

  /**
   * Read file content
   */
  static async readFile(workspaceId: string, filePath: string, userId: string): Promise<string> {
    // Check database first
    const dbFile = await DBFileService.findByPath(workspaceId, filePath, userId)
    if (dbFile && dbFile.content) {
      return dbFile.content
    }

    // Fall back to file system
    const fullPath = this.getFullPath(workspaceId, filePath)
    
    try {
      await this.validatePath(fullPath, workspaceId)
      const content = await fs.readFile(fullPath, 'utf-8')
      
      // Update database
      if (dbFile) {
        await DBFileService.update(dbFile.id, userId, { content })
      }
      
      return content
    } catch (error) {
      console.error('Failed to read file:', error)
      throw error
    }
  }

  /**
   * Write file content
   */
  static async writeFile(
    workspaceId: string,
    filePath: string,
    content: string,
    userId: string
  ): Promise<void> {
    const fullPath = this.getFullPath(workspaceId, filePath)
    
    try {
      await this.validatePath(fullPath, workspaceId)
      await this.validateFileSize(content)
      await this.validateFileExtension(filePath)
      
      // Ensure directory exists
      const dir = path.dirname(fullPath)
      await fs.mkdir(dir, { recursive: true })
      
      // Write to file system
      await fs.writeFile(fullPath, content, 'utf-8')
      
      // Update database
      const fileName = path.basename(filePath)
      const mimeType = this.getMimeType(filePath)
      
      try {
        const existingFile = await DBFileService.findByPath(workspaceId, filePath, userId)
        
        if (existingFile) {
          await DBFileService.update(existingFile.id, userId, {
            content,
            mimeType,
          })
        } else {
          await DBFileService.create({
            name: fileName,
            path: filePath,
            type: 'FILE',
            content,
            mimeType,
            workspaceId,
            userId,
          })
        }
      } catch (dbError) {
        console.error('Database update failed, but file was written:', dbError)
      }
      
    } catch (error) {
      console.error('Failed to write file:', error)
      throw error
    }
  }

  /**
   * Create directory
   */
  static async createDirectory(
    workspaceId: string,
    dirPath: string,
    userId: string
  ): Promise<void> {
    const fullPath = this.getFullPath(workspaceId, dirPath)
    
    try {
      await this.validatePath(fullPath, workspaceId)
      await fs.mkdir(fullPath, { recursive: true })
      
      // Update database
      const dirName = path.basename(dirPath)
      await DBFileService.create({
        name: dirName,
        path: dirPath,
        type: 'DIRECTORY',
        workspaceId,
        userId,
      })
      
    } catch (error) {
      console.error('Failed to create directory:', error)
      throw error
    }
  }

  /**
   * Delete file or directory
   */
  static async deleteItem(
    workspaceId: string,
    itemPath: string,
    userId: string
  ): Promise<void> {
    const fullPath = this.getFullPath(workspaceId, itemPath)
    
    try {
      await this.validatePath(fullPath, workspaceId)
      
      const stats = await fs.stat(fullPath)
      
      if (stats.isDirectory()) {
        await fs.rm(fullPath, { recursive: true, force: true })
      } else {
        await fs.unlink(fullPath)
      }
      
      // Update database
      const dbFile = await DBFileService.findByPath(workspaceId, itemPath, userId)
      if (dbFile) {
        await DBFileService.delete(dbFile.id, userId)
      }
      
    } catch (error) {
      console.error('Failed to delete item:', error)
      throw error
    }
  }

  /**
   * Move/rename file or directory
   */
  static async moveItem(
    workspaceId: string,
    sourcePath: string,
    targetPath: string,
    userId: string
  ): Promise<void> {
    const sourceFullPath = this.getFullPath(workspaceId, sourcePath)
    const targetFullPath = this.getFullPath(workspaceId, targetPath)
    
    try {
      await this.validatePath(sourceFullPath, workspaceId)
      await this.validatePath(targetFullPath, workspaceId)
      
      // Ensure target directory exists
      const targetDir = path.dirname(targetFullPath)
      await fs.mkdir(targetDir, { recursive: true })
      
      // Move file/directory
      await fs.rename(sourceFullPath, targetFullPath)
      
      // Update database
      const dbFile = await DBFileService.findByPath(workspaceId, sourcePath, userId)
      if (dbFile) {
        const newName = path.basename(targetPath)
        await DBFileService.update(dbFile.id, userId, {
          name: newName,
          path: targetPath,
        })
      }
      
    } catch (error) {
      console.error('Failed to move item:', error)
      throw error
    }
  }

  /**
   * Copy file or directory
   */
  static async copyItem(
    workspaceId: string,
    sourcePath: string,
    targetPath: string,
    userId: string
  ): Promise<void> {
    const sourceFullPath = this.getFullPath(workspaceId, sourcePath)
    const targetFullPath = this.getFullPath(workspaceId, targetPath)
    
    try {
      await this.validatePath(sourceFullPath, workspaceId)
      await this.validatePath(targetFullPath, workspaceId)
      
      // Ensure target directory exists
      const targetDir = path.dirname(targetFullPath)
      await fs.mkdir(targetDir, { recursive: true })
      
      // Copy file/directory
      await fs.cp(sourceFullPath, targetFullPath, { recursive: true })
      
      // Update database
      const sourceFile = await DBFileService.findByPath(workspaceId, sourcePath, userId)
      if (sourceFile) {
        const newName = path.basename(targetPath)
        await DBFileService.create({
          name: newName,
          path: targetPath,
          type: sourceFile.type,
          content: sourceFile.content,
          mimeType: sourceFile.mimeType,
          workspaceId,
          userId,
        })
      }
      
    } catch (error) {
      console.error('Failed to copy item:', error)
      throw error
    }
  }

  /**
   * Search files
   */
  static async searchFiles(options: FileSearchOptions): Promise<FileSystemItem[]> {
    const { workspaceId, query, fileTypes, maxResults = 50 } = options
    
    try {
      // Search in database first
      const dbResults = await DBFileService.findWorkspaceFiles(workspaceId, 'system')
      
      const filteredResults = dbResults
        .filter(file => {
          // Text search
          const matchesQuery = !query || 
            file.name.toLowerCase().includes(query.toLowerCase()) ||
            file.path.toLowerCase().includes(query.toLowerCase())
          
          // File type filter
          const matchesType = !fileTypes || fileTypes.length === 0 ||
            fileTypes.some(type => file.name.endsWith(type))
          
          return matchesQuery && matchesType
        })
        .slice(0, maxResults)
        .map(file => ({
          id: file.id,
          name: file.name,
          path: file.path,
          type: file.type.toLowerCase() as 'file' | 'directory',
          size: file.size,
          mimeType: file.mimeType || undefined,
          createdAt: file.createdAt,
          updatedAt: file.updatedAt,
          permissions: {
            read: true,
            write: true,
            execute: file.type === 'DIRECTORY',
          },
        }))
      
      return filteredResults
    } catch (error) {
      console.error('Failed to search files:', error)
      throw error
    }
  }

  /**
   * Get file info
   */
  static async getFileInfo(
    workspaceId: string,
    filePath: string,
    userId: string
  ): Promise<FileSystemItem> {
    const fullPath = this.getFullPath(workspaceId, filePath)
    
    try {
      await this.validatePath(fullPath, workspaceId)
      const stats = await fs.stat(fullPath)
      
      return {
        id: crypto.createHash('md5').update(filePath).digest('hex'),
        name: path.basename(filePath),
        path: filePath,
        type: stats.isDirectory() ? 'directory' : 'file',
        size: stats.size,
        mimeType: stats.isFile() ? this.getMimeType(filePath) : undefined,
        createdAt: stats.birthtime,
        updatedAt: stats.mtime,
        permissions: {
          read: true,
          write: true,
          execute: stats.isDirectory(),
        },
      }
    } catch (error) {
      console.error('Failed to get file info:', error)
      throw error
    }
  }

  /**
   * Build file tree recursively
   */
  private static async buildFileTree(
    currentPath: string,
    basePath: string,
    workspaceId: string,
    userId: string,
    depth: number = 0
  ): Promise<FileSystemItem[]> {
    if (depth > 10) return [] // Prevent infinite recursion
    
    try {
      const items = await fs.readdir(currentPath, { withFileTypes: true })
      const result: FileSystemItem[] = []
      
      for (const item of items) {
        const itemPath = path.join(currentPath, item.name)
        const relativePath = path.relative(basePath, itemPath)
        const stats = await fs.stat(itemPath)
        
        const fileItem: FileSystemItem = {
          id: crypto.createHash('md5').update(relativePath).digest('hex'),
          name: item.name,
          path: relativePath,
          type: item.isDirectory() ? 'directory' : 'file',
          size: stats.size,
          mimeType: item.isFile() ? this.getMimeType(item.name) : undefined,
          createdAt: stats.birthtime,
          updatedAt: stats.mtime,
          permissions: {
            read: true,
            write: true,
            execute: item.isDirectory(),
          },
        }
        
        if (item.isDirectory()) {
          fileItem.children = await this.buildFileTree(
            itemPath,
            basePath,
            workspaceId,
            userId,
            depth + 1
          )
        }
        
        result.push(fileItem)
      }
      
      return result.sort((a, b) => {
        // Directories first, then files
        if (a.type !== b.type) {
          return a.type === 'directory' ? -1 : 1
        }
        return a.name.localeCompare(b.name)
      })
    } catch (error) {
      console.error('Failed to build file tree:', error)
      return []
    }
  }

  /**
   * Helper methods
   */
  private static getWorkspacePath(workspaceId: string): string {
    return path.join(this.WORKSPACE_BASE, workspaceId)
  }

  private static getFullPath(workspaceId: string, filePath: string): string {
    const workspacePath = this.getWorkspacePath(workspaceId)
    return path.resolve(workspacePath, filePath)
  }

  private static async validatePath(fullPath: string, workspaceId: string): Promise<void> {
    const workspacePath = this.getWorkspacePath(workspaceId)
    const resolvedPath = path.resolve(fullPath)
    
    if (!resolvedPath.startsWith(workspacePath)) {
      throw new Error('Path outside workspace not allowed')
    }
  }

  private static async validateFileSize(content: string): Promise<void> {
    const size = Buffer.byteLength(content, 'utf-8')
    if (size > this.MAX_FILE_SIZE) {
      throw new Error(`File size exceeds limit of ${this.MAX_FILE_SIZE} bytes`)
    }
  }

  private static async validateFileExtension(filePath: string): Promise<void> {
    const ext = path.extname(filePath).toLowerCase()
    if (ext && !this.ALLOWED_EXTENSIONS.has(ext)) {
      throw new Error(`File extension '${ext}' not allowed`)
    }
  }

  private static getMimeType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase()
    const mimeTypes: Record<string, string> = {
      '.txt': 'text/plain',
      '.md': 'text/markdown',
      '.js': 'application/javascript',
      '.ts': 'application/typescript',
      '.json': 'application/json',
      '.html': 'text/html',
      '.css': 'text/css',
      '.py': 'text/x-python',
      '.java': 'text/x-java-source',
      '.cpp': 'text/x-c++src',
      '.c': 'text/x-csrc',
      '.php': 'text/x-php',
      '.rb': 'text/x-ruby',
      '.go': 'text/x-go',
      '.rs': 'text/x-rust',
      '.xml': 'application/xml',
      '.yaml': 'application/x-yaml',
      '.yml': 'application/x-yaml',
      '.pdf': 'application/pdf',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.zip': 'application/zip',
    }
    
    return mimeTypes[ext] || 'application/octet-stream'
  }
}
