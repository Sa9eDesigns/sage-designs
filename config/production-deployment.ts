/**
 * Production Deployment Configuration
 * Comprehensive setup for deploying the autonomous development workspace
 */

export interface DeploymentConfig {
  environment: 'development' | 'staging' | 'production'
  platform: 'vercel' | 'netlify' | 'aws' | 'docker' | 'kubernetes'
  database: DatabaseConfig
  ai: AIConfig
  security: SecurityConfig
  monitoring: MonitoringConfig
  performance: PerformanceConfig
}

export interface DatabaseConfig {
  provider: 'postgresql' | 'mysql' | 'sqlite'
  url: string
  poolSize: number
  ssl: boolean
  migrations: boolean
  backup: {
    enabled: boolean
    schedule: string
    retention: number
  }
}

export interface AIConfig {
  providers: {
    google: {
      apiKey: string
      models: string[]
      rateLimits: {
        requestsPerMinute: number
        tokensPerMinute: number
      }
    }
    anthropic: {
      apiKey: string
      models: string[]
      rateLimits: {
        requestsPerMinute: number
        tokensPerMinute: number
      }
    }
    openai: {
      apiKey: string
      models: string[]
      rateLimits: {
        requestsPerMinute: number
        tokensPerMinute: number
      }
    }
  }
  fallback: {
    enabled: boolean
    order: string[]
  }
  caching: {
    enabled: boolean
    ttl: number
    maxSize: number
  }
}

export interface SecurityConfig {
  authentication: {
    providers: string[]
    sessionTimeout: number
    mfa: boolean
  }
  authorization: {
    rbac: boolean
    permissions: string[]
  }
  encryption: {
    algorithm: string
    keyRotation: boolean
  }
  rateLimit: {
    windowMs: number
    maxRequests: number
  }
  cors: {
    origins: string[]
    credentials: boolean
  }
}

export interface MonitoringConfig {
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error'
    format: 'json' | 'text'
    destinations: string[]
  }
  metrics: {
    enabled: boolean
    provider: 'prometheus' | 'datadog' | 'newrelic'
    interval: number
  }
  tracing: {
    enabled: boolean
    provider: 'jaeger' | 'zipkin' | 'datadog'
    sampleRate: number
  }
  alerts: {
    enabled: boolean
    channels: string[]
    thresholds: {
      errorRate: number
      responseTime: number
      cpuUsage: number
      memoryUsage: number
    }
  }
}

export interface PerformanceConfig {
  caching: {
    redis: {
      url: string
      ttl: number
      maxMemory: string
    }
    cdn: {
      provider: 'cloudflare' | 'aws' | 'fastly'
      enabled: boolean
    }
  }
  optimization: {
    compression: boolean
    minification: boolean
    bundleAnalysis: boolean
  }
  scaling: {
    autoScaling: boolean
    minInstances: number
    maxInstances: number
    targetCPU: number
  }
}

// Production configuration
export const productionConfig: DeploymentConfig = {
  environment: 'production',
  platform: 'vercel',
  
  database: {
    provider: 'postgresql',
    url: process.env.DATABASE_URL!,
    poolSize: 20,
    ssl: true,
    migrations: true,
    backup: {
      enabled: true,
      schedule: '0 2 * * *', // Daily at 2 AM
      retention: 30, // 30 days
    },
  },

  ai: {
    providers: {
      google: {
        apiKey: process.env.GOOGLE_AI_API_KEY!,
        models: ['gemini-2.0-flash-exp', 'gemini-1.5-pro'],
        rateLimits: {
          requestsPerMinute: 60,
          tokensPerMinute: 100000,
        },
      },
      anthropic: {
        apiKey: process.env.ANTHROPIC_API_KEY!,
        models: ['claude-3-sonnet', 'claude-3-haiku'],
        rateLimits: {
          requestsPerMinute: 50,
          tokensPerMinute: 80000,
        },
      },
      openai: {
        apiKey: process.env.OPENAI_API_KEY!,
        models: ['gpt-4', 'gpt-4-turbo'],
        rateLimits: {
          requestsPerMinute: 40,
          tokensPerMinute: 60000,
        },
      },
    },
    fallback: {
      enabled: true,
      order: ['google', 'anthropic', 'openai'],
    },
    caching: {
      enabled: true,
      ttl: 3600, // 1 hour
      maxSize: 1000, // 1000 entries
    },
  },

  security: {
    authentication: {
      providers: ['google', 'github', 'email'],
      sessionTimeout: 86400, // 24 hours
      mfa: true,
    },
    authorization: {
      rbac: true,
      permissions: ['read', 'write', 'admin', 'deploy'],
    },
    encryption: {
      algorithm: 'AES-256-GCM',
      keyRotation: true,
    },
    rateLimit: {
      windowMs: 900000, // 15 minutes
      maxRequests: 100,
    },
    cors: {
      origins: [
        'https://sage-designs.vercel.app',
        'https://autonomous-workspace.sage-designs.com',
      ],
      credentials: true,
    },
  },

  monitoring: {
    logging: {
      level: 'info',
      format: 'json',
      destinations: ['console', 'file', 'datadog'],
    },
    metrics: {
      enabled: true,
      provider: 'datadog',
      interval: 60000, // 1 minute
    },
    tracing: {
      enabled: true,
      provider: 'datadog',
      sampleRate: 0.1, // 10%
    },
    alerts: {
      enabled: true,
      channels: ['email', 'slack', 'pagerduty'],
      thresholds: {
        errorRate: 0.05, // 5%
        responseTime: 2000, // 2 seconds
        cpuUsage: 0.8, // 80%
        memoryUsage: 0.85, // 85%
      },
    },
  },

  performance: {
    caching: {
      redis: {
        url: process.env.REDIS_URL!,
        ttl: 3600,
        maxMemory: '256mb',
      },
      cdn: {
        provider: 'cloudflare',
        enabled: true,
      },
    },
    optimization: {
      compression: true,
      minification: true,
      bundleAnalysis: true,
    },
    scaling: {
      autoScaling: true,
      minInstances: 2,
      maxInstances: 10,
      targetCPU: 70, // 70%
    },
  },
}

// Staging configuration
export const stagingConfig: DeploymentConfig = {
  ...productionConfig,
  environment: 'staging',
  
  database: {
    ...productionConfig.database,
    poolSize: 10,
    backup: {
      enabled: false,
      schedule: '',
      retention: 0,
    },
  },

  ai: {
    ...productionConfig.ai,
    providers: {
      ...productionConfig.ai.providers,
      google: {
        ...productionConfig.ai.providers.google,
        rateLimits: {
          requestsPerMinute: 30,
          tokensPerMinute: 50000,
        },
      },
    },
  },

  security: {
    ...productionConfig.security,
    cors: {
      origins: ['https://staging.sage-designs.vercel.app'],
      credentials: true,
    },
  },

  performance: {
    ...productionConfig.performance,
    scaling: {
      autoScaling: false,
      minInstances: 1,
      maxInstances: 3,
      targetCPU: 80,
    },
  },
}

// Development configuration
export const developmentConfig: DeploymentConfig = {
  ...productionConfig,
  environment: 'development',
  
  database: {
    provider: 'sqlite',
    url: 'file:./dev.db',
    poolSize: 5,
    ssl: false,
    migrations: true,
    backup: {
      enabled: false,
      schedule: '',
      retention: 0,
    },
  },

  security: {
    ...productionConfig.security,
    authentication: {
      ...productionConfig.security.authentication,
      mfa: false,
    },
    cors: {
      origins: ['http://localhost:3000', 'http://localhost:5173'],
      credentials: true,
    },
  },

  monitoring: {
    ...productionConfig.monitoring,
    logging: {
      level: 'debug',
      format: 'text',
      destinations: ['console'],
    },
    metrics: {
      enabled: false,
      provider: 'prometheus',
      interval: 60000,
    },
    tracing: {
      enabled: false,
      provider: 'jaeger',
      sampleRate: 1.0,
    },
    alerts: {
      enabled: false,
      channels: [],
      thresholds: productionConfig.monitoring.alerts.thresholds,
    },
  },

  performance: {
    ...productionConfig.performance,
    caching: {
      redis: {
        url: 'redis://localhost:6379',
        ttl: 300,
        maxMemory: '64mb',
      },
      cdn: {
        provider: 'cloudflare',
        enabled: false,
      },
    },
    scaling: {
      autoScaling: false,
      minInstances: 1,
      maxInstances: 1,
      targetCPU: 90,
    },
  },
}

// Get configuration based on environment
export function getDeploymentConfig(): DeploymentConfig {
  const env = process.env.NODE_ENV || 'development'
  
  switch (env) {
    case 'production':
      return productionConfig
    case 'staging':
      return stagingConfig
    default:
      return developmentConfig
  }
}

// Validate configuration
export function validateConfig(config: DeploymentConfig): boolean {
  const requiredEnvVars = [
    'DATABASE_URL',
    'GOOGLE_AI_API_KEY',
    'ANTHROPIC_API_KEY',
    'NEXTAUTH_SECRET',
    'NEXTAUTH_URL',
  ]

  if (config.environment === 'production') {
    requiredEnvVars.push(
      'REDIS_URL',
      'DATADOG_API_KEY',
      'SMTP_HOST',
      'SMTP_USER',
      'SMTP_PASS'
    )
  }

  const missingVars = requiredEnvVars.filter(varName => !process.env[varName])
  
  if (missingVars.length > 0) {
    console.error('Missing required environment variables:', missingVars)
    return false
  }

  return true
}
