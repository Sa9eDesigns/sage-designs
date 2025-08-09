import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'

// GET /api/knowledge - Get knowledge base documents
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('workspaceId')
    const query = searchParams.get('q')
    const type = searchParams.get('type')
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

    // Build filter conditions
    const where: any = {
      workspaceId,
    }

    if (type) {
      where.type = type
    }

    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
        { tags: { has: query } },
      ]
    }

    // Get documents
    const [documents, total] = await Promise.all([
      db.document.findMany({
        where,
        select: {
          id: true,
          title: true,
          type: true,
          size: true,
          tags: true,
          createdAt: true,
          updatedAt: true,
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          // Only include content if specifically requested
          ...(searchParams.get('includeContent') === 'true' && { content: true }),
        },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.document.count({ where }),
    ])

    return Response.json({
      documents,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    })
  } catch (error) {
    console.error('[Knowledge API GET] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// POST /api/knowledge - Create new document
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const {
      workspaceId,
      title,
      content,
      type = 'DOCUMENT',
      tags = [],
      metadata = {},
    } = await req.json()

    if (!workspaceId || !title || !content) {
      return new Response('Workspace ID, title, and content are required', { status: 400 })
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

    // Calculate content size
    const size = Buffer.byteLength(content, 'utf8')

    // Create document
    const document = await db.document.create({
      data: {
        workspaceId,
        title: title.trim(),
        content,
        type: type as 'DOCUMENT' | 'NOTE' | 'REFERENCE' | 'TEMPLATE',
        size,
        tags: Array.isArray(tags) ? tags : [],
        metadata,
        createdById: session.user.id,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    return Response.json(document)
  } catch (error) {
    console.error('[Knowledge API POST] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PUT /api/knowledge - Update document
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const {
      id,
      title,
      content,
      type,
      tags,
      metadata,
    } = await req.json()

    if (!id) {
      return new Response('Document ID is required', { status: 400 })
    }

    // Get document and check permissions
    const document = await db.document.findUnique({
      where: { id },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId: session.user.id },
            },
          },
        },
      },
    })

    if (!document || document.workspace.members.length === 0) {
      return new Response('Document not found or access denied', { status: 404 })
    }

    // Calculate new size if content is being updated
    const size = content !== undefined ? Buffer.byteLength(content, 'utf8') : undefined

    // Update document
    const updatedDocument = await db.document.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(content !== undefined && { content, size }),
        ...(type !== undefined && { type }),
        ...(tags !== undefined && { tags: Array.isArray(tags) ? tags : [] }),
        ...(metadata !== undefined && { metadata }),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    return Response.json(updatedDocument)
  } catch (error) {
    console.error('[Knowledge API PUT] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// DELETE /api/knowledge - Delete document
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const documentId = searchParams.get('id')

    if (!documentId) {
      return new Response('Document ID is required', { status: 400 })
    }

    // Get document and check permissions
    const document = await db.document.findUnique({
      where: { id: documentId },
      include: {
        workspace: {
          include: {
            members: {
              where: { userId: session.user.id },
            },
          },
        },
      },
    })

    if (!document || document.workspace.members.length === 0) {
      return new Response('Document not found or access denied', { status: 404 })
    }

    // Only allow deletion by document creator or workspace admin/owner
    const membership = document.workspace.members[0]
    if (document.createdById !== session.user.id && 
        membership.role !== 'OWNER' && 
        membership.role !== 'ADMIN') {
      return new Response('Insufficient permissions to delete this document', { status: 403 })
    }

    // Delete document
    await db.document.delete({
      where: { id: documentId },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('[Knowledge API DELETE] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// Note: Search functionality moved to /api/knowledge/search endpoint
