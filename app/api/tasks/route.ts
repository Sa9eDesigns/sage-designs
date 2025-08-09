import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'

// GET /api/tasks - Get tasks for a workspace
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const workspaceId = searchParams.get('workspaceId')
    const status = searchParams.get('status')
    const assigneeId = searchParams.get('assigneeId')
    const priority = searchParams.get('priority')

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

    if (status) {
      where.status = status
    }

    if (assigneeId) {
      where.assigneeId = assigneeId
    }

    if (priority) {
      where.priority = priority
    }

    // Get tasks
    const tasks = await db.task.findMany({
      where,
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: {
            comments: true,
            attachments: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    return Response.json(tasks)
  } catch (error) {
    console.error('[Tasks API GET] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// POST /api/tasks - Create new task
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const {
      workspaceId,
      title,
      description,
      status = 'TODO',
      priority = 'MEDIUM',
      assigneeId,
      dueDate,
      tags,
    } = await req.json()

    if (!workspaceId || !title) {
      return new Response('Workspace ID and title are required', { status: 400 })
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

    // Validate assignee if provided
    if (assigneeId) {
      const assigneeMembership = await db.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: assigneeId,
            workspaceId,
          },
        },
      })

      if (!assigneeMembership) {
        return new Response('Assignee is not a member of this workspace', { status: 400 })
      }
    }

    // Create task
    const task = await db.task.create({
      data: {
        workspaceId,
        title: title.trim(),
        description: description?.trim() || null,
        status: status as 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'CANCELLED',
        priority: priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT',
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        tags: tags || [],
        createdById: session.user.id,
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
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

    return Response.json(task)
  } catch (error) {
    console.error('[Tasks API POST] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PUT /api/tasks - Update task
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const {
      id,
      title,
      description,
      status,
      priority,
      assigneeId,
      dueDate,
      tags,
    } = await req.json()

    if (!id) {
      return new Response('Task ID is required', { status: 400 })
    }

    // Get task and check permissions
    const task = await db.task.findUnique({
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

    if (!task || task.workspace.members.length === 0) {
      return new Response('Task not found or access denied', { status: 404 })
    }

    // Validate assignee if provided
    if (assigneeId) {
      const assigneeMembership = await db.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: assigneeId,
            workspaceId: task.workspaceId,
          },
        },
      })

      if (!assigneeMembership) {
        return new Response('Assignee is not a member of this workspace', { status: 400 })
      }
    }

    // Update task
    const updatedTask = await db.task.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(status !== undefined && { status }),
        ...(priority !== undefined && { priority }),
        ...(assigneeId !== undefined && { assigneeId }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(tags !== undefined && { tags }),
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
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

    return Response.json(updatedTask)
  } catch (error) {
    console.error('[Tasks API PUT] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// DELETE /api/tasks - Delete task
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const taskId = searchParams.get('id')

    if (!taskId) {
      return new Response('Task ID is required', { status: 400 })
    }

    // Get task and check permissions
    const task = await db.task.findUnique({
      where: { id: taskId },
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

    if (!task || task.workspace.members.length === 0) {
      return new Response('Task not found or access denied', { status: 404 })
    }

    // Only allow deletion by task creator or workspace admin/owner
    const membership = task.workspace.members[0]
    if (task.createdById !== session.user.id && 
        membership.role !== 'OWNER' && 
        membership.role !== 'ADMIN') {
      return new Response('Insufficient permissions to delete this task', { status: 403 })
    }

    // Delete task
    await db.task.delete({
      where: { id: taskId },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('[Tasks API DELETE] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
