import { NextRequest } from 'next/server'
import { auth } from '@/auth'
import { streamText, tool } from 'ai'
import { openai } from '@ai-sdk/openai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'
import { db } from '@/lib/db'
import { promises as fs } from 'fs'
import { join } from 'path'

// Define tools for the assistant
const assistantTools = {
  // File system operations
  readFile: tool({
    description: 'Read the contents of a file in the workspace',
    parameters: z.object({
      path: z.string().describe('The file path relative to the workspace root'),
    }),
    execute: async ({ path }) => {
      try {
        const fullPath = join(process.cwd(), path)
        const content = await fs.readFile(fullPath, 'utf-8')
        return {
          success: true,
          content,
          path,
        }
      } catch (error) {
        return {
          success: false,
          error: `Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`,
          path,
        }
      }
    },
  }),

  writeFile: tool({
    description: 'Write content to a file in the workspace',
    parameters: z.object({
      path: z.string().describe('The file path relative to the workspace root'),
      content: z.string().describe('The content to write to the file'),
    }),
    execute: async ({ path, content }) => {
      try {
        const fullPath = join(process.cwd(), path)
        await fs.writeFile(fullPath, content, 'utf-8')
        return {
          success: true,
          message: `Successfully wrote to ${path}`,
          path,
        }
      } catch (error) {
        return {
          success: false,
          error: `Failed to write file: ${error instanceof Error ? error.message : 'Unknown error'}`,
          path,
        }
      }
    },
  }),

  listFiles: tool({
    description: 'List files and directories in a workspace directory',
    parameters: z.object({
      path: z.string().default('.').describe('The directory path to list (default: current directory)'),
    }),
    execute: async ({ path }) => {
      try {
        const fullPath = join(process.cwd(), path)
        const entries = await fs.readdir(fullPath, { withFileTypes: true })
        
        const files = entries
          .filter(entry => entry.isFile())
          .map(entry => ({
            name: entry.name,
            type: 'file' as const,
            path: join(path, entry.name),
          }))
        
        const directories = entries
          .filter(entry => entry.isDirectory())
          .map(entry => ({
            name: entry.name,
            type: 'directory' as const,
            path: join(path, entry.name),
          }))

        return {
          success: true,
          files,
          directories,
          path,
        }
      } catch (error) {
        return {
          success: false,
          error: `Failed to list directory: ${error instanceof Error ? error.message : 'Unknown error'}`,
          path,
        }
      }
    },
  }),

  // Code analysis and generation
  analyzeCode: tool({
    description: 'Analyze code for quality, patterns, and potential improvements',
    parameters: z.object({
      code: z.string().describe('The code to analyze'),
      language: z.string().optional().describe('The programming language (optional)'),
    }),
    execute: async ({ code, language }) => {
      // Simple code analysis - in production, this could use more sophisticated tools
      const lines = code.split('\n')
      const analysis = {
        lineCount: lines.length,
        hasComments: lines.some(line => line.trim().startsWith('//') || line.trim().startsWith('/*')),
        hasTypeScript: language === 'typescript' || code.includes('interface ') || code.includes('type '),
        complexity: lines.filter(line => 
          line.includes('if ') || 
          line.includes('for ') || 
          line.includes('while ') || 
          line.includes('switch ')
        ).length,
        suggestions: [] as string[],
      }

      if (!analysis.hasComments && lines.length > 10) {
        analysis.suggestions.push('Consider adding comments to improve code readability')
      }

      if (analysis.complexity > 5) {
        analysis.suggestions.push('High complexity detected - consider breaking into smaller functions')
      }

      return {
        success: true,
        analysis,
        language: language || 'unknown',
      }
    },
  }),

  // Project management
  createReactComponent: tool({
    description: 'Generate a new React component with TypeScript',
    parameters: z.object({
      name: z.string().describe('The component name (PascalCase)'),
      props: z.array(z.object({
        name: z.string(),
        type: z.string(),
        optional: z.boolean().default(false),
      })).optional().describe('Component props interface'),
      directory: z.string().default('components').describe('Directory to create the component in'),
    }),
    execute: async ({ name, props = [], directory }) => {
      try {
        const propsInterface = props.length > 0 ? `
interface ${name}Props {
${props.map(prop => `  ${prop.name}${prop.optional ? '?' : ''}: ${prop.type}`).join('\n')}
}` : ''

        const propsParam = props.length > 0 ? `{ ${props.map(p => p.name).join(', ')} }: ${name}Props` : ''

        const componentCode = `'use client'

import { FC } from 'react'
${propsInterface}

export const ${name}: FC${props.length > 0 ? `<${name}Props>` : ''} = (${propsParam}) => {
  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">${name}</h2>
      {/* Add your component content here */}
    </div>
  )
}

export default ${name}
`

        const fileName = `${name.toLowerCase().replace(/([A-Z])/g, '-$1').substring(1)}.tsx`
        const filePath = join(directory, fileName)
        
        return {
          success: true,
          component: {
            name,
            code: componentCode,
            path: filePath,
            props,
          },
          message: `Generated React component ${name}`,
        }
      } catch (error) {
        return {
          success: false,
          error: `Failed to generate component: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }
      }
    },
  }),

  // Workspace operations
  getWorkspaceInfo: tool({
    description: 'Get information about the current workspace',
    parameters: z.object({}),
    execute: async () => {
      try {
        // Read package.json for project info
        const packageJsonPath = join(process.cwd(), 'package.json')
        const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'))
        
        return {
          success: true,
          workspace: {
            name: packageJson.name || 'Unknown Project',
            version: packageJson.version || '0.0.0',
            description: packageJson.description || '',
            dependencies: Object.keys(packageJson.dependencies || {}),
            devDependencies: Object.keys(packageJson.devDependencies || {}),
            scripts: Object.keys(packageJson.scripts || {}),
          },
        }
      } catch (error) {
        return {
          success: false,
          error: `Failed to get workspace info: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }
      }
    },
  }),
}

export async function POST(req: NextRequest) {
  try {
    // Get user session
    const session = await auth()
    if (!session?.user?.id) {
      return new Response('Unauthorized', { status: 401 })
    }

    // Parse request body
    const { messages, workspaceId } = await req.json()

    // Validate input
    if (!messages || !Array.isArray(messages)) {
      return new Response('Invalid messages format', { status: 400 })
    }

    // System prompt for the assistant
    const systemPrompt = `You are SAGE, an intelligent AI assistant for software development and workspace management. You have access to various tools to help with:

1. **File Operations**: Reading, writing, and listing files in the workspace
2. **Code Analysis**: Analyzing code quality and suggesting improvements  
3. **Component Generation**: Creating React components with TypeScript
4. **Workspace Management**: Getting project information and managing development tasks

You should:
- Be helpful, accurate, and efficient
- Use tools when appropriate to perform actual operations
- Provide clear explanations of what you're doing
- Suggest best practices and improvements
- Be proactive in offering relevant assistance

Current workspace: ${workspaceId || 'default'}
User: ${session.user.name || session.user.email || 'Developer'}`

    // Use Google Gemini for better reasoning and tool calling
    const result = await streamText({
      model: google('gemini-2.0-flash-exp'),
      system: systemPrompt,
      messages,
      tools: assistantTools,
      maxSteps: 5,
      temperature: 0.7,
      maxTokens: 4096,
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error('[Assistant API] Error:', error)
    
    if (error instanceof Error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
    
    return new Response('Internal server error', { status: 500 })
  }
}
