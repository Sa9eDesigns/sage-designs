import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { WebService } from '@/lib/services/web'
import { ErrorHandler, validateRequired } from '@/lib/services/error-handler'
import { webFetchSchema, validateSchema } from '@/lib/validations/schemas'

// POST /api/web/fetch - Fetch web page content
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const requestId = req.headers.get('x-request-id') || undefined
    const userId = validateRequired(session.user.id, 'User ID', requestId)

    const body = await req.json()
    const validatedData = validateSchema(webFetchSchema, body)

    // Validate URL format
    if (!WebService.isValidUrl(validatedData.url)) {
      throw ErrorHandler.badRequest('Invalid URL format', requestId)
    }

    // Normalize URL
    const normalizedUrl = WebService.normalizeUrl(validatedData.url)

    // Check URL accessibility first
    const accessibility = await WebService.checkUrlAccessibility(normalizedUrl)
    if (!accessibility.accessible) {
      throw ErrorHandler.badRequest(
        `URL is not accessible: ${accessibility.error || 'Unknown error'}`,
        requestId
      )
    }

    // Fetch page content
    const pageContent = await WebService.fetchWebPage(normalizedUrl)

    // Get domain information
    const domainInfo = WebService.getDomainInfo(normalizedUrl)

    return Response.json({
      success: true,
      data: {
        ...pageContent,
        domainInfo,
        fetchedAt: new Date().toISOString(),
        accessibility: accessibility.status,
      },
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}

// GET /api/web/fetch - Check URL accessibility
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      throw ErrorHandler.unauthorized()
    }

    const { searchParams } = new URL(req.url)
    const url = searchParams.get('url')

    if (!url) {
      throw ErrorHandler.badRequest('URL parameter is required')
    }

    // Validate URL format
    if (!WebService.isValidUrl(url)) {
      throw ErrorHandler.badRequest('Invalid URL format')
    }

    // Check URL accessibility
    const accessibility = await WebService.checkUrlAccessibility(url)

    return Response.json({
      success: true,
      data: {
        url,
        accessible: accessibility.accessible,
        status: accessibility.status,
        error: accessibility.error,
        checkedAt: new Date().toISOString(),
      },
    })
  } catch (error) {
    return ErrorHandler.handleError(error, req.headers.get('x-request-id') || undefined)
  }
}
