import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/lib/db'

// POST /api/knowledge/search - Advanced search in knowledge base
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    const {
      workspaceId,
      query,
      filters = {},
      limit = 20,
      offset = 0,
    } = await req.json()

    if (!workspaceId || !query) {
      return new Response('Workspace ID and query are required', { status: 400 })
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

    // Build search conditions
    const where: any = {
      workspaceId,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ],
    }

    // Apply filters
    if (filters.type) {
      where.type = filters.type
    }

    if (filters.tags && filters.tags.length > 0) {
      where.tags = { hasSome: filters.tags }
    }

    if (filters.createdBy) {
      where.createdById = filters.createdBy
    }

    if (filters.dateRange) {
      where.createdAt = {
        gte: new Date(filters.dateRange.start),
        lte: new Date(filters.dateRange.end),
      }
    }

    // Perform search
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
          // Include snippet of content for search results
          content: true,
        },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.document.count({ where }),
    ])

    // Create search result snippets
    const results = documents.map(doc => ({
      ...doc,
      snippet: createSnippet(doc.content, query),
      content: undefined, // Remove full content from response
    }))

    return Response.json({
      results,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
      query,
    })
  } catch (error) {
    console.error('[Knowledge Search API] Error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}

// Helper function to create content snippets
function createSnippet(content: string, query: string, maxLength = 200): string {
  const queryLower = query.toLowerCase()
  const contentLower = content.toLowerCase()
  const index = contentLower.indexOf(queryLower)
  
  if (index === -1) {
    return content.substring(0, maxLength) + (content.length > maxLength ? '...' : '')
  }
  
  const start = Math.max(0, index - 50)
  const end = Math.min(content.length, index + query.length + 150)
  
  let snippet = content.substring(start, end)
  
  if (start > 0) snippet = '...' + snippet
  if (end < content.length) snippet = snippet + '...'
  
  return snippet
}
