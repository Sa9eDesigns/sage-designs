import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { WebService } from '@/lib/services/web'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { webSearchSchema, validateSchema } from '@/lib/validations/schemas'

// POST /api/web/search - Search the web
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const validatedData = validateSchema(webSearchSchema, body)

    // Perform web search
    const results = await WebService.searchWeb({
      query: validatedData.query,
      count: validatedData.count,
      offset: validatedData.offset,
      language: validatedData.language,
      region: validatedData.region,
      safeSearch: validatedData.safeSearch,
    })

    // Transform results to match expected format
    const transformedResults = results.map((result, index) => ({
      id: `search_${Date.now()}_${index}`,
      title: result.title,
      url: result.url,
      snippet: result.snippet,
      displayUrl: result.displayUrl,
      source: 'google',
      relevanceScore: 1 - (index * 0.1), // Simple relevance scoring
      favicon: result.favicon,
    }))

    return Response.json({
      success: true,
      data: transformedResults,
      metadata: {
        query: validatedData.query,
        count: results.length,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// GET /api/web/search - Get search suggestions (optional)
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const { searchParams } = new URL(req.url)
    const query = searchParams.get('q')

    if (!query) {
      throw ErrorHandler.badRequest('Query parameter is required')
    }

    // For now, return simple suggestions based on query
    // In a real implementation, you might use Google Suggest API or similar
    const suggestions = [
      `${query} tutorial`,
      `${query} documentation`,
      `${query} examples`,
      `${query} best practices`,
      `${query} guide`,
    ].filter(suggestion => suggestion.length <= 100)

    return Response.json({
      success: true,
      data: suggestions,
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}
