import { z } from 'zod'

// User schemas
export const userProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  bio: z.string().max(500, 'Bio too long').optional(),
  location: z.string().max(100, 'Location too long').optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  github: z.string()
    .regex(/^[a-zA-Z0-9]([a-zA-Z0-9-])*[a-zA-Z0-9]$/, 'Invalid GitHub username')
    .optional()
    .or(z.literal('')),
  twitter: z.string()
    .regex(/^[a-zA-Z0-9_]{1,15}$/, 'Invalid Twitter username')
    .optional()
    .or(z.literal('')),
  company: z.string().max(100, 'Company name too long').optional(),
  jobRole: z.string().max(100, 'Job role too long').optional(),
})

export const userPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  language: z.string().min(2).max(5).default('en'),
  notifications: z.object({
    email: z.boolean().default(true),
    push: z.boolean().default(true),
    mentions: z.boolean().default(true),
    updates: z.boolean().default(false),
  }).default({}),
  ai: z.object({
    model: z.enum(['gemini-2.0-flash-exp', 'gpt-4', 'gpt-4-turbo', 'claude-3-sonnet', 'claude-3-haiku'])
      .default('gemini-2.0-flash-exp'),
    temperature: z.number().min(0).max(2).default(0.7),
    maxTokens: z.number().min(1).max(8192).default(4096),
    autoSave: z.boolean().default(true),
  }).default({}),
  editor: z.object({
    fontSize: z.number().min(8).max(32).default(14),
    tabSize: z.number().min(1).max(8).default(2),
    wordWrap: z.boolean().default(true),
    minimap: z.boolean().default(true),
    lineNumbers: z.boolean().default(true),
  }).default({}),
  workspace: z.object({
    sidebarCollapsed: z.boolean().default(false),
    defaultView: z.enum(['files', 'chat', 'terminal', 'web']).default('files'),
    autoSaveInterval: z.number().min(5).max(300).default(30),
  }).default({}),
})

// Workspace schemas
export const workspaceCreateSchema = z.object({
  name: z.string().min(1, 'Workspace name is required').max(100, 'Name too long'),
  description: z.string().max(500, 'Description too long').optional(),
  slug: z.string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug too long')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  isPublic: z.boolean().default(false),
})

export const workspaceUpdateSchema = z.object({
  name: z.string().min(1, 'Workspace name is required').max(100, 'Name too long').optional(),
  description: z.string().max(500, 'Description too long').optional(),
  slug: z.string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug too long')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  settings: z.record(z.any()).optional(),
})

export const workspaceMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER']).default('MEMBER'),
})

// Task schemas
export const taskCreateSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200, 'Title too long'),
  description: z.string().max(2000, 'Description too long').optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  assigneeId: z.string().cuid().optional(),
  dueDate: z.string().datetime().optional(),
  tags: z.array(z.string().max(50)).max(10, 'Too many tags').default([]),
})

export const taskUpdateSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200, 'Title too long').optional(),
  description: z.string().max(2000, 'Description too long').optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  assigneeId: z.string().cuid().optional(),
  dueDate: z.string().datetime().optional(),
  tags: z.array(z.string().max(50)).max(10, 'Too many tags').optional(),
})

// File schemas
export const fileCreateSchema = z.object({
  name: z.string().min(1, 'File name is required').max(255, 'File name too long'),
  path: z.string().min(1, 'File path is required').max(1000, 'Path too long'),
  type: z.enum(['FILE', 'DIRECTORY']),
  content: z.string().max(50 * 1024 * 1024, 'File content too large').optional(),
  mimeType: z.string().optional(),
})

export const fileUpdateSchema = z.object({
  name: z.string().min(1, 'File name is required').max(255, 'File name too long').optional(),
  content: z.string().max(50 * 1024 * 1024, 'File content too large').optional(),
  mimeType: z.string().optional(),
})

// Document schemas
export const documentCreateSchema = z.object({
  title: z.string().min(1, 'Document title is required').max(200, 'Title too long'),
  content: z.string().min(1, 'Document content is required').max(1024 * 1024, 'Content too large'),
  type: z.enum(['DOCUMENT', 'NOTE', 'REFERENCE', 'TEMPLATE']).default('DOCUMENT'),
  tags: z.array(z.string().max(50)).max(20, 'Too many tags').default([]),
})

export const documentUpdateSchema = z.object({
  title: z.string().min(1, 'Document title is required').max(200, 'Title too long').optional(),
  content: z.string().min(1, 'Document content is required').max(1024 * 1024, 'Content too large').optional(),
  type: z.enum(['DOCUMENT', 'NOTE', 'REFERENCE', 'TEMPLATE']).optional(),
  tags: z.array(z.string().max(50)).max(20, 'Too many tags').optional(),
})

// Chat schemas
export const chatCreateSchema = z.object({
  title: z.string().max(200, 'Title too long').optional(),
  workspaceId: z.string().cuid().optional(),
  settings: z.record(z.any()).optional(),
})

export const messageCreateSchema = z.object({
  role: z.enum(['USER', 'ASSISTANT', 'SYSTEM', 'TOOL']),
  content: z.any(), // Can be string or structured content
  metadata: z.record(z.any()).optional(),
})

// AI schemas
export const aiCompletionSchema = z.object({
  model: z.enum(['gemini-2.0-flash-exp', 'gpt-4', 'gpt-4-turbo', 'claude-3-sonnet', 'claude-3-haiku']),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string().min(1, 'Message content is required'),
  })).min(1, 'At least one message is required'),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().min(1).max(8192).default(4096),
  stream: z.boolean().default(false),
  systemPrompt: z.string().optional(),
})

export const codeGenerationSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(2000, 'Prompt too long'),
  language: z.string().min(1, 'Programming language is required').max(50),
  model: z.enum(['gemini-2.0-flash-exp', 'gpt-4', 'gpt-4-turbo', 'claude-3-sonnet', 'claude-3-haiku'])
    .default('gemini-2.0-flash-exp'),
})

// Terminal schemas
export const terminalCommandSchema = z.object({
  command: z.string().min(1, 'Command is required').max(1000, 'Command too long'),
  workingDirectory: z.string().max(500, 'Working directory path too long').default('/'),
  timeout: z.number().min(1000).max(300000).default(30000), // 1s to 5min
  environment: z.record(z.string()).optional(),
  input: z.string().optional(),
})

// Web search schemas
export const webSearchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(500, 'Query too long'),
  count: z.number().min(1).max(50).default(10),
  offset: z.number().min(0).default(0),
  language: z.string().length(2).default('en'),
  region: z.string().length(2).default('us'),
  safeSearch: z.enum(['off', 'moderate', 'strict']).default('moderate'),
})

export const webFetchSchema = z.object({
  url: z.string().url('Invalid URL'),
})

// Pagination schema
export const paginationSchema = z.object({
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
})

// Search schema
export const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(200, 'Query too long'),
  filters: z.record(z.any()).optional(),
}).merge(paginationSchema)

// Email schemas
export const emailVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
  token: z.string().min(1, 'Verification token is required'),
})

export const passwordResetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128, 'Password too long'),
})

// Credentials authentication schemas
export const signUpCredentialsSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export const signInCredentialsSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const contactFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  company: z.string().max(100, 'Company name too long').optional(),
  subject: z.string().min(1, 'Subject is required').max(200, 'Subject too long'),
  message: z.string().min(1, 'Message is required').max(2000, 'Message too long'),
  inquiryType: z.enum(['sales', 'support', 'partnership', 'billing', 'general']).optional(),
})

// Validation helper functions
export function validateSchema<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data)
}

export function validateSchemaAsync<T>(schema: z.ZodSchema<T>, data: unknown): Promise<T> {
  return schema.parseAsync(data)
}

export function isValidSchema<T>(schema: z.ZodSchema<T>, data: unknown): data is T {
  return schema.safeParse(data).success
}

// Common validation patterns
export const slugPattern = /^[a-z0-9-]+$/
export const usernamePattern = /^[a-zA-Z0-9_-]+$/
export const hexColorPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/
export const semverPattern = /^\d+\.\d+\.\d+$/

// File validation helpers
export const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const allowedDocumentTypes = ['application/pdf', 'text/plain', 'text/markdown']
export const allowedCodeTypes = [
  'text/javascript',
  'application/typescript',
  'text/x-python',
  'text/x-java-source',
  'text/x-c++src',
  'text/x-csrc',
  'text/html',
  'text/css',
]

export function isAllowedFileType(mimeType: string, allowedTypes: string[]): boolean {
  return allowedTypes.includes(mimeType)
}

export function getFileTypeCategory(mimeType: string): 'image' | 'document' | 'code' | 'other' {
  if (allowedImageTypes.includes(mimeType)) return 'image'
  if (allowedDocumentTypes.includes(mimeType)) return 'document'
  if (allowedCodeTypes.includes(mimeType)) return 'code'
  return 'other'
}
