import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'
import { promises as fs } from 'fs'
import path from 'path'

// GET /api/files - Get file tree or file content
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('workspaceId')
    const filePath = searchParams.get('path')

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

    if (filePath) {
      // Get specific file content
      const file = await db.file.findFirst({
        where: {
          workspaceId,
          path: filePath,
        },
      })

      if (!file) {
        return new Response('File not found', { status: 404 })
      }

      return Response.json({
        path: file.path,
        name: file.name,
        content: file.content,
        type: file.type,
        size: file.size,
        updatedAt: file.updatedAt,
      })
    } else {
      // Get file tree
      const files = await db.file.findMany({
        where: { workspaceId },
        select: {
          id: true,
          name: true,
          path: true,
          type: true,
          size: true,
          updatedAt: true,
        },
        orderBy: [
          { type: 'asc' }, // Directories first
          { name: 'asc' },
        ],
      })

      // Build tree structure
      const tree = buildFileTree(files)
      return Response.json(tree)
    }
  } catch (error) {
    console.error('[Files API GET] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// POST /api/files - Create new file or directory
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { workspaceId, path: filePath, name, type, content = '' } = await req.json()

    if (!workspaceId || !filePath || !name || !type) {
      return new Response('Missing required fields', { status: 400 })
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

    // Check if file already exists
    const existingFile = await db.file.findFirst({
      where: {
        workspaceId,
        path: filePath,
      },
    })

    if (existingFile) {
      return new Response('File already exists', { status: 409 })
    }

    // Create file
    const file = await db.file.create({
      data: {
        workspaceId,
        path: filePath,
        name,
        type: type as 'FILE' | 'DIRECTORY',
        content: type === 'FILE' ? content : null,
        size: type === 'FILE' ? Buffer.byteLength(content, 'utf8') : 0,
        createdById: session.user.id,
      },
    })

    return Response.json({
      id: file.id,
      path: file.path,
      name: file.name,
      type: file.type,
      size: file.size,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt,
    })
  } catch (error) {
    console.error('[Files API POST] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PUT /api/files - Update file content
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { workspaceId, path: filePath, content, name } = await req.json()

    if (!workspaceId || !filePath) {
      return new Response('Workspace ID and file path are required', { status: 400 })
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

    // Find and update file
    const file = await db.file.findFirst({
      where: {
        workspaceId,
        path: filePath,
      },
    })

    if (!file) {
      return new Response('File not found', { status: 404 })
    }

    const updatedFile = await db.file.update({
      where: { id: file.id },
      data: {
        ...(content !== undefined && {
          content,
          size: Buffer.byteLength(content, 'utf8'),
        }),
        ...(name && { name }),
        updatedById: session.user.id,
      },
    })

    return Response.json({
      id: updatedFile.id,
      path: updatedFile.path,
      name: updatedFile.name,
      type: updatedFile.type,
      size: updatedFile.size,
      updatedAt: updatedFile.updatedAt,
    })
  } catch (error) {
    console.error('[Files API PUT] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// DELETE /api/files - Delete file or directory
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('workspaceId')
    const filePath = searchParams.get('path')

    if (!workspaceId || !filePath) {
      return new Response('Workspace ID and file path are required', { status: 400 })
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

    // Delete file and any children (for directories)
    await db.file.deleteMany({
      where: {
        workspaceId,
        OR: [
          { path: filePath },
          { path: { startsWith: filePath + '/' } },
        ],
      },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('[Files API DELETE] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// Helper function to build file tree structure
function buildFileTree(files: any[]) {
  const tree: any[] = []
  const pathMap = new Map()

  // Sort files to ensure directories come before their children
  files.sort((a, b) => a.path.localeCompare(b.path))

  for (const file of files) {
    const pathParts = file.path.split('/').filter(Boolean)
    let currentLevel = tree
    let currentPath = ''

    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i]
      currentPath += (currentPath ? '/' : '') + part
      
      let existingNode = currentLevel.find(node => node.name === part)
      
      if (!existingNode) {
        const isFile = i === pathParts.length - 1 && file.type === 'FILE'
        existingNode = {
          id: isFile ? file.id : currentPath,
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'directory',
          ...(isFile && {
            size: file.size,
            updatedAt: file.updatedAt,
          }),
          ...(!isFile && { children: [] }),
        }
        currentLevel.push(existingNode)
      }
      
      if (existingNode.children) {
        currentLevel = existingNode.children
      }
    }
  }

  return tree
}
