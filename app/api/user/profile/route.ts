import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'

// GET /api/user/profile - Get user profile
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        bio: true,
        location: true,
        website: true,
        github: true,
        twitter: true,
        company: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            workspaces: true,
            chats: true,
          },
        },
      },
    })

    if (!user) {
      return new Response('User not found', { status: 404 })
    }

    return Response.json(user)
  } catch (error) {
    console.error('[User Profile GET] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PUT /api/user/profile - Update user profile
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const {
      name,
      bio,
      location,
      website,
      github,
      twitter,
      company,
      role,
    } = await req.json()

    // Validate required fields
    if (!name || name.trim().length === 0) {
      return new Response('Name is required', { status: 400 })
    }

    // Validate website URL if provided
    if (website && website.trim().length > 0) {
      try {
        new URL(website)
      } catch {
        return new Response('Invalid website URL', { status: 400 })
      }
    }

    // Validate social usernames (basic validation)
    if (github && !/^[a-zA-Z0-9]([a-zA-Z0-9-])*[a-zA-Z0-9]$/.test(github)) {
      return new Response('Invalid GitHub username', { status: 400 })
    }

    if (twitter && !/^[a-zA-Z0-9_]{1,15}$/.test(twitter)) {
      return new Response('Invalid Twitter username', { status: 400 })
    }

    // Update user profile
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        name: name.trim(),
        bio: bio?.trim() || null,
        location: location?.trim() || null,
        website: website?.trim() || null,
        github: github?.trim() || null,
        twitter: twitter?.trim() || null,
        company: company?.trim() || null,
        role: role?.trim() || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        bio: true,
        location: true,
        website: true,
        github: true,
        twitter: true,
        company: true,
        role: true,
        updatedAt: true,
      },
    })

    return Response.json(updatedUser)
  } catch (error) {
    console.error('[User Profile PUT] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PATCH /api/user/profile - Partially update user profile
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const updates = await req.json()

    // Validate that we have at least one field to update
    const allowedFields = ['name', 'bio', 'location', 'website', 'github', 'twitter', 'company', 'role']
    const fieldsToUpdate = Object.keys(updates).filter(key => allowedFields.includes(key))

    if (fieldsToUpdate.length === 0) {
      return new Response('No valid fields to update', { status: 400 })
    }

    // Validate specific fields if they're being updated
    if (updates.name !== undefined && (!updates.name || updates.name.trim().length === 0)) {
      return new Response('Name cannot be empty', { status: 400 })
    }

    if (updates.website !== undefined && updates.website && updates.website.trim().length > 0) {
      try {
        new URL(updates.website)
      } catch {
        return new Response('Invalid website URL', { status: 400 })
      }
    }

    if (updates.github !== undefined && updates.github && !/^[a-zA-Z0-9]([a-zA-Z0-9-])*[a-zA-Z0-9]$/.test(updates.github)) {
      return new Response('Invalid GitHub username', { status: 400 })
    }

    if (updates.twitter !== undefined && updates.twitter && !/^[a-zA-Z0-9_]{1,15}$/.test(updates.twitter)) {
      return new Response('Invalid Twitter username', { status: 400 })
    }

    // Prepare update data
    const updateData: any = {}
    fieldsToUpdate.forEach(field => {
      const value = updates[field]
      updateData[field] = value && typeof value === 'string' ? value.trim() : value
    })

    // Update user profile
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        bio: true,
        location: true,
        website: true,
        github: true,
        twitter: true,
        company: true,
        role: true,
        updatedAt: true,
      },
    })

    return Response.json(updatedUser)
  } catch (error) {
    console.error('[User Profile PATCH] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// DELETE /api/user/profile - Delete user account
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const confirm = searchParams.get('confirm')

    if (confirm !== 'true') {
      return new Response('Account deletion must be confirmed', { status: 400 })
    }

    // Delete user account (this will cascade delete related records)
    await db.user.delete({
      where: { id: session.user.id },
    })

    return Response.json({ success: true, message: 'Account deleted successfully' })
  } catch (error) {
    console.error('[User Profile DELETE] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
