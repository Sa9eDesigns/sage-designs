import { WebBrowsingConfig } from './types'

export const DEFAULT_WEB_BROWSING_CONFIG: WebBrowsingConfig = {
  browserless: {
    endpoint: process.env.BROWSERLESS_ENDPOINT || 'wss://chrome.browserless.io',
    token: process.env.BROWSERLESS_TOKEN || '',
    timeout: 30000,
    maxConcurrent: 5,
  },
  search: {
    google: {
      apiKey: process.env.GOOGLE_SEARCH_API_KEY || '',
      searchEngineId: process.env.GOOGLE_SEARCH_ENGINE_ID || '',
    },
    bing: {
      apiKey: process.env.BING_SEARCH_API_KEY || '',
    },
    duckduckgo: {
      enabled: true,
    },
  },
  scraping: {
    userAgent: 'Mozilla/5.0 (compatible; SAGE-Designs/1.0; +https://sagedesigns.ai)',
    timeout: 30000,
    maxRetries: 3,
    respectRobots: true,
    rateLimit: {
      requests: 10,
      window: 60000, // 1 minute
    },
  },
  security: {
    allowedDomains: [
      // Common safe domains
      'wikipedia.org',
      'github.com',
      'stackoverflow.com',
      'developer.mozilla.org',
      'w3schools.com',
      'medium.com',
      'dev.to',
      'hackernews.com',
      'reddit.com',
      'youtube.com',
      'google.com',
      'bing.com',
      'duckduckgo.com',
    ],
    blockedDomains: [
      // Known malicious or problematic domains
      'malware-example.com',
      'phishing-site.com',
    ],
    maxFileSize: 50 * 1024 * 1024, // 50MB
    allowedFileTypes: [
      'text/html',
      'text/plain',
      'application/json',
      'application/xml',
      'text/xml',
      'text/css',
      'application/javascript',
      'text/javascript',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
    ],
    sanitizeContent: true,
  },
  caching: {
    enabled: true,
    ttl: 300000, // 5 minutes
    maxSize: 1000, // Maximum number of cached items
  },
}

export function validateWebBrowsingConfig(config: Partial<WebBrowsingConfig>): WebBrowsingConfig {
  const validatedConfig = { ...DEFAULT_WEB_BROWSING_CONFIG, ...config }

  // Validate required fields
  if (!validatedConfig.browserless.endpoint) {
    throw new Error('Browserless endpoint is required')
  }

  if (!validatedConfig.browserless.token) {
    console.warn('Browserless token not provided - some features may not work')
  }

  // Validate search engines
  if (validatedConfig.search.google?.apiKey && !validatedConfig.search.google?.searchEngineId) {
    throw new Error('Google Search Engine ID is required when API key is provided')
  }

  // Validate rate limiting
  if (validatedConfig.scraping.rateLimit.requests <= 0) {
    throw new Error('Rate limit requests must be greater than 0')
  }

  if (validatedConfig.scraping.rateLimit.window <= 0) {
    throw new Error('Rate limit window must be greater than 0')
  }

  // Validate timeouts
  if (validatedConfig.browserless.timeout <= 0) {
    throw new Error('Browserless timeout must be greater than 0')
  }

  if (validatedConfig.scraping.timeout <= 0) {
    throw new Error('Scraping timeout must be greater than 0')
  }

  // Validate security settings
  if (validatedConfig.security.maxFileSize <= 0) {
    throw new Error('Max file size must be greater than 0')
  }

  // Validate caching settings
  if (validatedConfig.caching.ttl <= 0) {
    throw new Error('Cache TTL must be greater than 0')
  }

  if (validatedConfig.caching.maxSize <= 0) {
    throw new Error('Cache max size must be greater than 0')
  }

  return validatedConfig
}

export function getWebBrowsingConfig(): WebBrowsingConfig {
  const config: Partial<WebBrowsingConfig> = {
    browserless: {
      endpoint: process.env.BROWSERLESS_ENDPOINT,
      token: process.env.BROWSERLESS_TOKEN,
      timeout: parseInt(process.env.BROWSERLESS_TIMEOUT || '30000'),
      maxConcurrent: parseInt(process.env.BROWSERLESS_MAX_CONCURRENT || '5'),
    },
    search: {
      google: process.env.GOOGLE_SEARCH_API_KEY ? {
        apiKey: process.env.GOOGLE_SEARCH_API_KEY,
        searchEngineId: process.env.GOOGLE_SEARCH_ENGINE_ID || '',
      } : undefined,
      bing: process.env.BING_SEARCH_API_KEY ? {
        apiKey: process.env.BING_SEARCH_API_KEY,
      } : undefined,
      duckduckgo: {
        enabled: process.env.DUCKDUCKGO_ENABLED !== 'false',
      },
    },
    scraping: {
      userAgent: process.env.WEB_SCRAPING_USER_AGENT,
      timeout: parseInt(process.env.WEB_SCRAPING_TIMEOUT || '30000'),
      maxRetries: parseInt(process.env.WEB_SCRAPING_MAX_RETRIES || '3'),
      respectRobots: process.env.WEB_SCRAPING_RESPECT_ROBOTS !== 'false',
      rateLimit: {
        requests: parseInt(process.env.WEB_SCRAPING_RATE_LIMIT_REQUESTS || '10'),
        window: parseInt(process.env.WEB_SCRAPING_RATE_LIMIT_WINDOW || '60000'),
      },
    },
    security: {
      allowedDomains: process.env.WEB_BROWSING_ALLOWED_DOMAINS?.split(','),
      blockedDomains: process.env.WEB_BROWSING_BLOCKED_DOMAINS?.split(','),
      maxFileSize: parseInt(process.env.WEB_BROWSING_MAX_FILE_SIZE || String(50 * 1024 * 1024)),
      allowedFileTypes: process.env.WEB_BROWSING_ALLOWED_FILE_TYPES?.split(','),
      sanitizeContent: process.env.WEB_BROWSING_SANITIZE_CONTENT !== 'false',
    },
    caching: {
      enabled: process.env.WEB_BROWSING_CACHE_ENABLED !== 'false',
      ttl: parseInt(process.env.WEB_BROWSING_CACHE_TTL || '300000'),
      maxSize: parseInt(process.env.WEB_BROWSING_CACHE_MAX_SIZE || '1000'),
    },
  }

  return validateWebBrowsingConfig(config)
}

// Environment variable validation
export function validateEnvironmentVariables(): {
  isValid: boolean
  errors: string[]
  warnings: string[]
} {
  const errors: string[] = []
  const warnings: string[] = []

  // Check required environment variables
  if (!process.env.BROWSERLESS_ENDPOINT) {
    errors.push('BROWSERLESS_ENDPOINT environment variable is required')
  }

  if (!process.env.BROWSERLESS_TOKEN) {
    warnings.push('BROWSERLESS_TOKEN not set - browser automation may not work')
  }

  // Check search engine configurations
  const hasGoogleConfig = process.env.GOOGLE_SEARCH_API_KEY && process.env.GOOGLE_SEARCH_ENGINE_ID
  const hasBingConfig = process.env.BING_SEARCH_API_KEY
  const hasDuckDuckGoConfig = process.env.DUCKDUCKGO_ENABLED !== 'false'

  if (!hasGoogleConfig && !hasBingConfig && !hasDuckDuckGoConfig) {
    warnings.push('No search engines configured - web search may not work')
  }

  if (process.env.GOOGLE_SEARCH_API_KEY && !process.env.GOOGLE_SEARCH_ENGINE_ID) {
    errors.push('GOOGLE_SEARCH_ENGINE_ID is required when GOOGLE_SEARCH_API_KEY is set')
  }

  // Check numeric environment variables
  const numericEnvVars = [
    'BROWSERLESS_TIMEOUT',
    'BROWSERLESS_MAX_CONCURRENT',
    'WEB_SCRAPING_TIMEOUT',
    'WEB_SCRAPING_MAX_RETRIES',
    'WEB_SCRAPING_RATE_LIMIT_REQUESTS',
    'WEB_SCRAPING_RATE_LIMIT_WINDOW',
    'WEB_BROWSING_MAX_FILE_SIZE',
    'WEB_BROWSING_CACHE_TTL',
    'WEB_BROWSING_CACHE_MAX_SIZE',
  ]

  for (const envVar of numericEnvVars) {
    const value = process.env[envVar]
    if (value && isNaN(parseInt(value))) {
      errors.push(`${envVar} must be a valid number`)
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  }
}

// Configuration presets for different environments
export const WEB_BROWSING_PRESETS = {
  development: {
    ...DEFAULT_WEB_BROWSING_CONFIG,
    scraping: {
      ...DEFAULT_WEB_BROWSING_CONFIG.scraping,
      timeout: 10000,
      maxRetries: 1,
      rateLimit: {
        requests: 5,
        window: 30000,
      },
    },
    caching: {
      ...DEFAULT_WEB_BROWSING_CONFIG.caching,
      ttl: 60000, // 1 minute
      maxSize: 100,
    },
  },
  production: {
    ...DEFAULT_WEB_BROWSING_CONFIG,
    scraping: {
      ...DEFAULT_WEB_BROWSING_CONFIG.scraping,
      timeout: 45000,
      maxRetries: 5,
      rateLimit: {
        requests: 20,
        window: 60000,
      },
    },
    caching: {
      ...DEFAULT_WEB_BROWSING_CONFIG.caching,
      ttl: 600000, // 10 minutes
      maxSize: 5000,
    },
  },
  testing: {
    ...DEFAULT_WEB_BROWSING_CONFIG,
    scraping: {
      ...DEFAULT_WEB_BROWSING_CONFIG.scraping,
      timeout: 5000,
      maxRetries: 1,
      rateLimit: {
        requests: 1,
        window: 10000,
      },
    },
    caching: {
      enabled: false,
      ttl: 0,
      maxSize: 0,
    },
  },
} as const

export function getPresetConfig(preset: keyof typeof WEB_BROWSING_PRESETS): WebBrowsingConfig {
  return WEB_BROWSING_PRESETS[preset]
}
