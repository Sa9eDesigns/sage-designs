import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'

// GET /api/user/preferences - Get user preferences
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    // Get user preferences from database
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        preferences: true,
      },
    })

    if (!user) {
      return new Response('User not found', { status: 404 })
    }

    // Return preferences with defaults
    const defaultPreferences = {
      theme: 'system',
      language: 'en',
      notifications: {
        email: true,
        push: true,
        mentions: true,
        updates: false,
      },
      ai: {
        model: 'gemini-2.0-flash-exp',
        temperature: 0.7,
        maxTokens: 4096,
        autoSave: true,
      },
      editor: {
        fontSize: 14,
        tabSize: 2,
        wordWrap: true,
        minimap: true,
        lineNumbers: true,
      },
      workspace: {
        sidebarCollapsed: false,
        defaultView: 'files',
        autoSaveInterval: 30,
      },
    }

    const preferences = user.preferences 
      ? { ...defaultPreferences, ...user.preferences }
      : defaultPreferences

    return Response.json(preferences)
  } catch (error) {
    console.error('[User Preferences GET] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PUT /api/user/preferences - Update user preferences
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const preferences = await req.json()

    // Validate preferences structure
    if (!preferences || typeof preferences !== 'object') {
      return new Response('Invalid preferences format', { status: 400 })
    }

    // Update user preferences
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        preferences,
      },
      select: {
        preferences: true,
      },
    })

    return Response.json(updatedUser.preferences)
  } catch (error) {
    console.error('[User Preferences PUT] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// PATCH /api/user/preferences - Partially update user preferences
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const partialPreferences = await req.json()

    // Get current preferences
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        preferences: true,
      },
    })

    if (!user) {
      return new Response('User not found', { status: 404 })
    }

    // Merge with existing preferences
    const currentPreferences = user.preferences || {}
    const updatedPreferences = mergeDeep(currentPreferences, partialPreferences)

    // Update user preferences
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        preferences: updatedPreferences,
      },
      select: {
        preferences: true,
      },
    })

    return Response.json(updatedUser.preferences)
  } catch (error) {
    console.error('[User Preferences PATCH] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// Helper function to deep merge objects
function mergeDeep(target: any, source: any): any {
  const output = { ...target }
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          output[key] = source[key]
        } else {
          output[key] = mergeDeep(target[key], source[key])
        }
      } else {
        output[key] = source[key]
      }
    })
  }
  
  return output
}

function isObject(item: any): boolean {
  return item && typeof item === 'object' && !Array.isArray(item)
}
