import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { WorkspaceService } from '@/lib/services/database'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { promises as fs } from 'fs'
import path from 'path'

interface ReactProject {
  id: string
  name: string
  path: string
  template: string
  packageManager: string
  status: 'created' | 'installing' | 'ready' | 'error'
  workspaceId: string
  lastModified: Date
  devServer?: {
    running: boolean
    port: number
    url: string
  }
}

// In-memory storage for React projects (in production, use database)
const reactProjects = new Map<string, ReactProject>()

// GET /api/workspace/react-projects - Get all React projects for workspace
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

    // Get React projects for this workspace
    const projects = Array.from(reactProjects.values())
      .filter(project => project.workspaceId === workspaceId)
      .map(project => ({
        ...project,
        // Check if project directory still exists
        exists: checkProjectExists(project.path),
      }))

    // Scan workspace for existing React projects
    const scannedProjects = await scanForReactProjects(workspaceId)
    
    // Merge with stored projects
    const allProjects = mergeProjects(projects, scannedProjects, workspaceId)

    return Response.json({
      success: true,
      projects: allProjects,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// POST /api/workspace/react-projects - Create or manage React projects
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const { workspaceId, action, projectId, config } = body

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
        return await createReactProject(workspaceId, config, requestId)
      
      case 'update':
        return await updateReactProject(projectId, config, requestId)
      
      case 'delete':
        return await deleteReactProject(projectId, requestId)
      
      default:
        throw ErrorHandler.badRequest('Invalid action', requestId)
    }
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

async function createReactProject(workspaceId: string, config: any, requestId?: string) {
  const { name, template = 'react-ts', packageManager = 'pnpm', description } = config

  if (!name) {
    throw ErrorHandler.badRequest('Project name is required', requestId)
  }

  // Validate project name (kebab-case)
  const projectName = name.toLowerCase().replace(/[^a-z0-9-]/g, '-')
  const projectPath = `./projects/${projectName}`

  // Check if project already exists
  const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
  const fullProjectPath = path.resolve(workspacePath, projectPath)
  
  try {
    await fs.access(fullProjectPath)
    throw ErrorHandler.badRequest('Project already exists', requestId)
  } catch {
    // Project doesn't exist, proceed
  }

  const projectId = `${workspaceId}_${projectName}_${Date.now()}`
  const project: ReactProject = {
    id: projectId,
    name: projectName,
    path: projectPath,
    template,
    packageManager,
    status: 'created',
    workspaceId,
    lastModified: new Date(),
  }

  // Store project
  reactProjects.set(projectId, project)

  return Response.json({
    success: true,
    message: `React project created: ${projectName}`,
    project,
  })
}

async function updateReactProject(projectId: string, config: any, requestId?: string) {
  const project = reactProjects.get(projectId)
  if (!project) {
    throw ErrorHandler.notFound('Project not found', requestId)
  }

  // Update project configuration
  const updatedProject = {
    ...project,
    ...config,
    lastModified: new Date(),
  }

  reactProjects.set(projectId, updatedProject)

  return Response.json({
    success: true,
    message: 'Project updated successfully',
    project: updatedProject,
  })
}

async function deleteReactProject(projectId: string, requestId?: string) {
  const project = reactProjects.get(projectId)
  if (!project) {
    throw ErrorHandler.notFound('Project not found', requestId)
  }

  // Remove from storage
  reactProjects.delete(projectId)

  return Response.json({
    success: true,
    message: 'Project removed successfully',
  })
}

async function checkProjectExists(projectPath: string): Promise<boolean> {
  try {
    const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
    const fullPath = path.resolve(workspacePath, projectPath)
    await fs.access(fullPath)
    return true
  } catch {
    return false
  }
}

async function scanForReactProjects(workspaceId: string): Promise<ReactProject[]> {
  const projects: ReactProject[] = []
  const workspacePath = process.env.WORKSPACE_PATH || process.cwd()

  try {
    // Look for package.json files that indicate React projects
    const scanDirectory = async (dir: string, depth = 0): Promise<void> => {
      if (depth > 3) return // Limit scan depth

      try {
        const entries = await fs.readdir(dir, { withFileTypes: true })
        
        for (const entry of entries) {
          if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
            const subDir = path.join(dir, entry.name)
            const packageJsonPath = path.join(subDir, 'package.json')
            
            try {
              const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'))
              
              // Check if it's a React project
              if (packageJson.dependencies?.react || packageJson.devDependencies?.react) {
                const relativePath = path.relative(workspacePath, subDir)
                const template = detectTemplate(packageJson)
                const packageManager = detectPackageManager(subDir)
                
                projects.push({
                  id: `scanned_${workspaceId}_${entry.name}_${Date.now()}`,
                  name: entry.name,
                  path: relativePath,
                  template,
                  packageManager,
                  status: 'ready',
                  workspaceId,
                  lastModified: new Date(),
                })
              }
            } catch {
              // Not a valid package.json or not a React project
            }
            
            // Recursively scan subdirectories
            await scanDirectory(subDir, depth + 1)
          }
        }
      } catch {
        // Directory not accessible
      }
    }

    await scanDirectory(workspacePath)
  } catch (error) {
    console.error('Error scanning for React projects:', error)
  }

  return projects
}

function detectTemplate(packageJson: any): string {
  if (packageJson.devDependencies?.typescript || packageJson.dependencies?.typescript) {
    if (packageJson.devDependencies?.['@swc/core'] || packageJson.dependencies?.['@swc/core']) {
      return 'react-swc-ts'
    }
    return 'react-ts'
  }
  
  if (packageJson.devDependencies?.['@swc/core'] || packageJson.dependencies?.['@swc/core']) {
    return 'react-swc'
  }
  
  return 'react'
}

async function detectPackageManager(projectPath: string): Promise<string> {
  try {
    // Check for lock files
    if (await fs.access(path.join(projectPath, 'pnpm-lock.yaml')).then(() => true).catch(() => false)) {
      return 'pnpm'
    }
    if (await fs.access(path.join(projectPath, 'yarn.lock')).then(() => true).catch(() => false)) {
      return 'yarn'
    }
    if (await fs.access(path.join(projectPath, 'package-lock.json')).then(() => true).catch(() => false)) {
      return 'npm'
    }
  } catch {
    // Default to pnpm
  }
  
  return 'pnpm'
}

function mergeProjects(
  storedProjects: ReactProject[], 
  scannedProjects: ReactProject[], 
  workspaceId: string
): ReactProject[] {
  const merged = new Map<string, ReactProject>()

  // Add stored projects
  storedProjects.forEach(project => {
    merged.set(project.path, project)
  })

  // Add scanned projects (don't override stored ones)
  scannedProjects.forEach(project => {
    if (!merged.has(project.path)) {
      merged.set(project.path, project)
    }
  })

  return Array.from(merged.values()).sort((a, b) => 
    b.lastModified.getTime() - a.lastModified.getTime()
  )
}
