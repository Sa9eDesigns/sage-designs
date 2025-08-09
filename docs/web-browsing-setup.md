# Web Browsing Setup Guide

This guide will help you set up the comprehensive web browsing and AI capabilities for the SAGE Designs assistant system.

## Overview

The web browsing system provides:
- **Intelligent Web Search** - AI-powered search across multiple engines
- **Content Scraping** - Extract and analyze web page content
- **Browser Automation** - Automated web interactions and form filling
- **Screenshot Capture** - Visual documentation of web content
- **Real-time Monitoring** - Track changes on web pages
- **AI Analysis** - Content summarization and insights

## Prerequisites

### 1. Browserless Service

You'll need a Browserless service for scalable browser automation:

**Option A: Browserless.io (Recommended)**
1. Sign up at [browserless.io](https://browserless.io)
2. Get your API token from the dashboard
3. Choose a plan based on your usage needs

**Option B: Self-hosted Browserless**
```bash
# Using Docker
docker run -p 3000:3000 browserless/chrome:latest

# Using Docker Compose
version: '3'
services:
  browserless:
    image: browserless/chrome:latest
    ports:
      - "3000:3000"
    environment:
      - MAX_CONCURRENT_SESSIONS=5
      - CONNECTION_TIMEOUT=60000
```

### 2. Search Engine APIs

Configure at least one search engine:

**Google Custom Search API**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable the Custom Search API
3. Create credentials (API key)
4. Set up a Custom Search Engine at [cse.google.com](https://cse.google.com)

**Bing Search API**
1. Go to [Azure Portal](https://portal.azure.com)
2. Create a Bing Search v7 resource
3. Get your API key from the resource

**DuckDuckGo**
- No API key required
- Uses the public Instant Answer API (limited functionality)

## Environment Configuration

Add these variables to your `.env.local` file:

```bash
# Browserless Configuration
BROWSERLESS_ENDPOINT="wss://chrome.browserless.io"
BROWSERLESS_TOKEN="your-browserless-token"
BROWSERLESS_TIMEOUT="30000"
BROWSERLESS_MAX_CONCURRENT="5"

# Search Engine APIs
GOOGLE_SEARCH_API_KEY="your-google-search-api-key"
GOOGLE_SEARCH_ENGINE_ID="your-google-search-engine-id"
BING_SEARCH_API_KEY="your-bing-search-api-key"
DUCKDUCKGO_ENABLED="true"

# Web Scraping Configuration
WEB_SCRAPING_USER_AGENT="Mozilla/5.0 (compatible; SAGE Designs/1.0; +https://sagedesigns.ai)"
WEB_SCRAPING_TIMEOUT="30000"
WEB_SCRAPING_MAX_RETRIES="3"
WEB_SCRAPING_RESPECT_ROBOTS="true"
WEB_SCRAPING_RATE_LIMIT_REQUESTS="10"
WEB_SCRAPING_RATE_LIMIT_WINDOW="60000"

# Security Settings
WEB_BROWSING_ALLOWED_DOMAINS="wikipedia.org,github.com,stackoverflow.com"
WEB_BROWSING_BLOCKED_DOMAINS="malware-example.com"
WEB_BROWSING_MAX_FILE_SIZE="52428800"
WEB_BROWSING_SANITIZE_CONTENT="true"

# Caching
WEB_BROWSING_CACHE_ENABLED="true"
WEB_BROWSING_CACHE_TTL="300000"
WEB_BROWSING_CACHE_MAX_SIZE="1000"
```

## Installation

Install the required dependencies:

```bash
npm install puppeteer @mozilla/readability jsdom
npm install --save-dev @types/jsdom
```

## Usage

### 1. AI Tools Integration

The web browsing tools are automatically available to the AI assistant:

```typescript
// The AI can now use these tools:
// - webSearch: Search the web for information
// - webScrape: Extract content from specific URLs
// - webScreenshot: Capture page screenshots
// - webAnalyze: AI-powered content analysis
// - webMonitor: Monitor pages for changes
```

### 2. Direct API Usage

```typescript
import { WebBrowsingProvider } from '@/lib/web-browsing/web-browsing-provider'
import { getWebBrowsingConfig } from '@/lib/web-browsing/config'

// Initialize the provider
const config = getWebBrowsingConfig()
const webProvider = WebBrowsingProvider.getInstance(config)

// Search the web
const results = await webProvider.search({
  query: 'React best practices',
  engine: 'google',
  maxResults: 10
})

// Scrape a webpage
const content = await webProvider.scrape('https://example.com', {
  extractLinks: true,
  extractImages: true,
  screenshot: true
})

// Take a screenshot
const screenshot = await webProvider.screenshot('https://example.com', {
  fullPage: true,
  format: 'png'
})
```

### 3. Component Usage

```tsx
import { WebBrowsingWorkspace } from '@/components/web-browsing/web-browsing-workspace'

function MyComponent() {
  return (
    <WebBrowsingWorkspace
      initialQuery="AI development tools"
      showSearchResults={true}
      showBrowser={true}
      showContentPreview={true}
      layout="horizontal"
    />
  )
}
```

## Security Considerations

### 1. Domain Restrictions

Configure allowed and blocked domains:

```bash
WEB_BROWSING_ALLOWED_DOMAINS="trusted-site1.com,trusted-site2.com"
WEB_BROWSING_BLOCKED_DOMAINS="malicious-site.com,spam-site.com"
```

### 2. Content Sanitization

Enable content sanitization to remove potentially harmful scripts:

```bash
WEB_BROWSING_SANITIZE_CONTENT="true"
```

### 3. Rate Limiting

Configure rate limits to prevent abuse:

```bash
WEB_SCRAPING_RATE_LIMIT_REQUESTS="10"  # Max requests
WEB_SCRAPING_RATE_LIMIT_WINDOW="60000"  # Per 60 seconds
```

### 4. File Size Limits

Set maximum file size for downloads:

```bash
WEB_BROWSING_MAX_FILE_SIZE="52428800"  # 50MB
```

## Performance Optimization

### 1. Caching

Enable caching for frequently accessed content:

```bash
WEB_BROWSING_CACHE_ENABLED="true"
WEB_BROWSING_CACHE_TTL="300000"      # 5 minutes
WEB_BROWSING_CACHE_MAX_SIZE="1000"   # Max cached items
```

### 2. Concurrent Sessions

Limit concurrent browser sessions:

```bash
BROWSERLESS_MAX_CONCURRENT="5"
```

### 3. Timeouts

Configure appropriate timeouts:

```bash
BROWSERLESS_TIMEOUT="30000"        # 30 seconds
WEB_SCRAPING_TIMEOUT="30000"       # 30 seconds
```

## Troubleshooting

### Common Issues

1. **Browserless Connection Failed**
   - Check your BROWSERLESS_TOKEN
   - Verify the endpoint URL
   - Ensure your plan has available sessions

2. **Search API Errors**
   - Verify API keys are correct
   - Check API quotas and limits
   - Ensure APIs are enabled in your cloud console

3. **Scraping Timeouts**
   - Increase timeout values
   - Check if the target site is responsive
   - Verify network connectivity

4. **Rate Limiting**
   - Reduce request frequency
   - Implement exponential backoff
   - Consider upgrading API plans

### Debug Mode

Enable debug logging:

```bash
LOG_LEVEL="debug"
```

### Health Checks

The system includes built-in health checks:

```typescript
import { validateEnvironmentVariables } from '@/lib/web-browsing/config'

const { isValid, errors, warnings } = validateEnvironmentVariables()
console.log('Config valid:', isValid)
console.log('Errors:', errors)
console.log('Warnings:', warnings)
```

## Best Practices

1. **Respect robots.txt**: Always enable robots.txt compliance
2. **Use appropriate delays**: Don't overwhelm target servers
3. **Handle errors gracefully**: Implement proper error handling
4. **Monitor usage**: Track API usage and costs
5. **Cache aggressively**: Cache content when possible
6. **Sanitize content**: Always sanitize scraped content
7. **Implement timeouts**: Set reasonable timeout values
8. **Use user agents**: Identify your bot appropriately

## API Reference

See the [Web Browsing API Documentation](./web-browsing-api.md) for detailed API reference.

## Examples

Check the [Web Browsing Examples](./web-browsing-examples.md) for practical usage examples.
