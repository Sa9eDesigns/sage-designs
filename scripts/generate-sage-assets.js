#!/usr/bin/env node

/**
 * SAGE Designs Asset Generator
 * This script generates various assets and configurations for SAGE Designs
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    log(`📁 Created directory: ${dirPath}`, 'blue');
  }
}

function generateFavicon() {
  log('🎨 Generating favicon configuration...', 'cyan');
  
  const faviconConfig = `// SAGE Designs Favicon Configuration
// Add this to your app/layout.tsx or next.config.js

export const faviconConfig = {
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};

// Web App Manifest for SAGE Designs
export const webManifest = {
  name: 'SAGE Designs',
  short_name: 'SAGE',
  description: 'AI-powered workspace assistant and design platform',
  start_url: '/',
  display: 'standalone',
  background_color: '#0a0a0a',
  theme_color: '#3b82f6',
  icons: [
    {
      src: '/android-chrome-192x192.png',
      sizes: '192x192',
      type: 'image/png'
    },
    {
      src: '/android-chrome-512x512.png',
      sizes: '512x512',
      type: 'image/png'
    }
  ]
};`;

  fs.writeFileSync('lib/config/favicon.ts', faviconConfig);
  log('✅ Generated favicon configuration', 'green');
}

function generateSEOConfig() {
  log('🔍 Generating SEO configuration...', 'cyan');
  
  const seoConfig = `// SAGE Designs SEO Configuration
import type { Metadata } from 'next';

export const defaultSEO: Metadata = {
  title: {
    default: 'SAGE Designs - AI-Powered Workspace Assistant',
    template: '%s | SAGE Designs'
  },
  description: 'Advanced AI-powered workspace assistant and design platform for code generation, task management, research, and creative workflows',
  keywords: [
    'AI assistant',
    'workspace management',
    'code generation',
    'design platform',
    'task management',
    'creative workflows',
    'SAGE Designs',
    'productivity tools'
  ],
  authors: [{ name: 'SAGE Designs Team' }],
  creator: 'SAGE Designs',
  publisher: 'SAGE Designs',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://sagedesigns.ai',
    siteName: 'SAGE Designs',
    title: 'SAGE Designs - AI-Powered Workspace Assistant',
    description: 'Advanced AI-powered workspace assistant and design platform for modern developers and creators',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SAGE Designs - AI-Powered Workspace Assistant',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@Sa9eDesigns',
    creator: '@Sa9eDesigns',
    title: 'SAGE Designs - AI-Powered Workspace Assistant',
    description: 'Advanced AI-powered workspace assistant and design platform',
    images: ['/twitter-image.png'],
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
  },
};

export const pageMetadata = {
  home: {
    title: 'SAGE Designs - AI-Powered Workspace Assistant',
    description: 'Transform your development workflow with SAGE, your intelligent AI assistant for code generation, task automation, and creative problem-solving.',
  },
  workspace: {
    title: 'Workspace - SAGE Designs',
    description: 'Your intelligent workspace powered by SAGE AI assistant. Manage projects, generate code, and streamline your workflow.',
  },
  dashboard: {
    title: 'Dashboard - SAGE Designs',
    description: 'Overview of your projects, tasks, and AI-powered insights with SAGE Designs dashboard.',
  },
  demo: {
    title: 'SAGE AI Demo - Experience the Future of Workspace Assistance',
    description: 'Try SAGE AI assistant in action. Experience intelligent code generation, task management, and creative problem-solving.',
  },
};`;

  ensureDirectoryExists('lib/config');
  fs.writeFileSync('lib/config/seo.ts', seoConfig);
  log('✅ Generated SEO configuration', 'green');
}

function generateBrandingConstants() {
  log('🎨 Generating branding constants...', 'cyan');
  
  const brandingConfig = `// SAGE Designs Branding Constants
export const SAGE_BRANDING = {
  // Company Information
  company: {
    name: 'SAGE Designs',
    fullName: 'SAGE Designs - AI-Powered Workspace Platform',
    tagline: 'Intelligent Design. Exceptional Results.',
    description: 'AI-powered workspace assistant and design platform for modern developers and creators',
  },

  // AI Agent Information
  agent: {
    name: 'SAGE',
    fullName: 'Smart Assistant for Generative Excellence',
    role: 'AI-Powered Workspace Assistant & Design Companion',
    avatar: '🧠',
    version: '1.0.0',
  },

  // Contact Information
  contact: {
    website: 'https://sagedesigns.ai',
    email: 'hello@sagedesigns.ai',
    support: 'support@sagedesigns.ai',
  },

  // Social Media
  social: {
    github: 'https://github.com/Sa9eDesigns',
    twitter: 'https://twitter.com/Sa9eDesigns',
    linkedin: 'https://linkedin.com/company/sage-designs',
  },

  // Brand Colors
  colors: {
    primary: '#3b82f6',      // Blue
    secondary: '#8b5cf6',    // Purple
    accent: '#10b981',       // Green
    background: '#0a0a0a',   // Dark
    surface: '#1a1a1a',      // Dark Gray
    text: '#ffffff',         // White
    muted: '#6b7280',        // Gray
  },

  // Typography
  fonts: {
    primary: 'Inter, system-ui, sans-serif',
    mono: 'JetBrains Mono, Consolas, monospace',
  },

  // Legal
  legal: {
    copyright: '© 2025 SAGE Designs. All rights reserved.',
    privacy: '/privacy',
    terms: '/terms',
  },
};

// Export individual constants for convenience
export const {
  company,
  agent,
  contact,
  social,
  colors,
  fonts,
  legal,
} = SAGE_BRANDING;`;

  fs.writeFileSync('lib/config/branding.ts', brandingConfig);
  log('✅ Generated branding constants', 'green');
}

function generateEnvironmentTemplate() {
  log('🔧 Generating environment template...', 'cyan');
  
  const envTemplate = `# SAGE Designs Environment Configuration
# Copy this file to .env.local and fill in your values

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/sage_designs"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-key-here"

# AI Providers
GOOGLE_GENERATIVE_AI_API_KEY="your-google-ai-api-key"
MISTRAL_API_KEY="your-mistral-api-key"
ANTHROPIC_API_KEY="your-anthropic-api-key"

# OAuth Providers
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
GITHUB_CLIENT_ID="your-github-oauth-client-id"
GITHUB_CLIENT_SECRET="your-github-oauth-client-secret"

# Web Browsing (Optional)
BROWSERLESS_ENDPOINT="wss://chrome.browserless.io"
BROWSERLESS_TOKEN="your-browserless-token"
GOOGLE_SEARCH_API_KEY="your-google-search-api-key"
GOOGLE_SEARCH_ENGINE_ID="your-google-search-engine-id"
BING_SEARCH_API_KEY="your-bing-search-api-key"

# Web Scraping Configuration
WEB_SCRAPING_USER_AGENT="Mozilla/5.0 (compatible; SAGE-Designs/1.0; +https://sagedesigns.ai)"
WEB_SCRAPING_TIMEOUT="30000"
WEB_SCRAPING_MAX_RETRIES="3"
WEB_SCRAPING_RESPECT_ROBOTS="true"
WEB_SCRAPING_RATE_LIMIT_REQUESTS="10"
WEB_SCRAPING_RATE_LIMIT_WINDOW="60000"

# Analytics (Optional)
GOOGLE_ANALYTICS_ID="your-ga-tracking-id"
VERCEL_ANALYTICS_ID="your-vercel-analytics-id"

# Feature Flags
ENABLE_AI_FEATURES="true"
ENABLE_WEB_BROWSING="true"
ENABLE_TERMINAL="true"
ENABLE_FILE_SYSTEM="true"`;

  fs.writeFileSync('.env.example', envTemplate);
  log('✅ Generated environment template', 'green');
}

function generateAssets() {
  log('🚀 SAGE Designs Asset Generator', 'cyan');
  log('===============================', 'cyan');
  log('');

  try {
    generateFavicon();
    generateSEOConfig();
    generateBrandingConstants();
    generateEnvironmentTemplate();

    log('');
    log('===============================', 'cyan');
    log('🎉 All assets generated successfully!', 'green');
    log('');
    log('Generated files:', 'blue');
    log('  • lib/config/favicon.ts - Favicon configuration', 'green');
    log('  • lib/config/seo.ts - SEO metadata', 'green');
    log('  • lib/config/branding.ts - Brand constants', 'green');
    log('  • .env.example - Environment template', 'green');
    log('');
    log('Next steps:', 'yellow');
    log('  1. Copy .env.example to .env.local and fill in your values', 'yellow');
    log('  2. Import and use the configurations in your components', 'yellow');
    log('  3. Generate actual favicon files using a favicon generator', 'yellow');
    log('  4. Create OG images and Twitter cards for social sharing', 'yellow');

  } catch (error) {
    log(`❌ Error generating assets: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Run the generator
if (require.main === module) {
  generateAssets();
}

module.exports = { generateAssets };
