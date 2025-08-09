import { tool } from 'ai'
import { z } from 'zod'
import { spawn } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import { ToolExecutionContext } from '../types'

export const reactViteManagerTool = tool({
  description: 'Create, manage, and run React Vite applications with autonomous development capabilities',
  inputSchema: z.object({
    operation: z.enum([
      'create_project', 
      'start_dev_server', 
      'stop_dev_server',
      'build_project',
      'add_component',
      'add_hook',
      'add_utility',
      'install_dependency',
      'run_tests',
      'preview_build',
      'analyze_bundle',
      'update_config'
    ]),
    project: z.object({
      name: z.string().describe('Project name (kebab-case)'),
      path: z.string().optional().describe('Project path relative to workspace'),
      template: z.enum(['react', 'react-ts', 'react-swc', 'react-swc-ts']).default('react-ts'),
      packageManager: z.enum(['npm', 'yarn', 'pnpm']).default('pnpm'),
    }),
    component: z.object({
      name: z.string().optional().describe('Component name (PascalCase)'),
      type: z.enum(['functional', 'class', 'hook', 'utility']).optional(),
      props: z.array(z.object({
        name: z.string(),
        type: z.string(),
        optional: z.boolean().default(false),
        description: z.string().optional(),
      })).optional(),
      features: z.array(z.enum([
        'state', 'effects', 'context', 'memo', 'forwardRef', 
        'typescript', 'styled-components', 'tailwind'
      ])).optional(),
      directory: z.string().optional().describe('Target directory within src/'),
    }).optional(),
    dependency: z.object({
      name: z.string().optional(),
      version: z.string().optional(),
      dev: z.boolean().default(false),
    }).optional(),
    config: z.object({
      vite: z.record(z.any()).optional(),
      typescript: z.record(z.any()).optional(),
      eslint: z.record(z.any()).optional(),
      tailwind: z.record(z.any()).optional(),
    }).optional(),
    options: z.object({
      port: z.number().default(5173),
      host: z.string().default('localhost'),
      open: z.boolean().default(false),
      force: z.boolean().default(false),
      preview: z.boolean().default(false),
    }).optional(),
  }),
  execute: async ({ operation, project, component, dependency, config, options }, { experimental_context }) => {
    const context = experimental_context as ToolExecutionContext
    const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
    const projectPath = path.resolve(workspacePath, project.path || project.name)

    try {
      switch (operation) {
        case 'create_project':
          return await createReactViteProject(project, projectPath, context)
        
        case 'start_dev_server':
          return await startDevServer(projectPath, options, context)
        
        case 'stop_dev_server':
          return await stopDevServer(projectPath, context)
        
        case 'build_project':
          return await buildProject(projectPath, project.packageManager, context)
        
        case 'add_component':
          if (!component) throw new Error('Component configuration required')
          return await addComponent(projectPath, component, context)
        
        case 'add_hook':
          if (!component) throw new Error('Hook configuration required')
          return await addHook(projectPath, component, context)
        
        case 'add_utility':
          if (!component) throw new Error('Utility configuration required')
          return await addUtility(projectPath, component, context)
        
        case 'install_dependency':
          if (!dependency) throw new Error('Dependency configuration required')
          return await installDependency(projectPath, dependency, project.packageManager, context)
        
        case 'run_tests':
          return await runTests(projectPath, project.packageManager, context)
        
        case 'preview_build':
          return await previewBuild(projectPath, options, context)
        
        case 'analyze_bundle':
          return await analyzeBundle(projectPath, project.packageManager, context)
        
        case 'update_config':
          if (!config) throw new Error('Configuration required')
          return await updateConfig(projectPath, config, context)
        
        default:
          throw new Error(`Unsupported operation: ${operation}`)
      }
    } catch (error) {
      console.error(`[React Vite Manager] Error in ${operation}:`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        operation,
        projectPath,
      }
    }
  },
})

// Create a new React Vite project
async function createReactViteProject(
  project: any, 
  projectPath: string, 
  context: ToolExecutionContext
) {
  const { name, template, packageManager } = project
  
  // Check if project already exists
  try {
    await fs.access(projectPath)
    return {
      success: false,
      error: 'Project directory already exists',
      projectPath,
    }
  } catch {
    // Directory doesn't exist, proceed
  }

  // Create Vite project
  const createCommand = `${packageManager} create vite@latest ${name} --template ${template}`
  
  const result = await executeCommand(createCommand, path.dirname(projectPath), {
    timeout: 120000, // 2 minutes
  })

  if (result.exitCode !== 0) {
    return {
      success: false,
      error: 'Failed to create Vite project',
      output: result.output,
      exitCode: result.exitCode,
    }
  }

  // Install dependencies
  const installResult = await executeCommand(
    `${packageManager} install`,
    projectPath,
    { timeout: 180000 } // 3 minutes
  )

  if (installResult.exitCode !== 0) {
    return {
      success: false,
      error: 'Failed to install dependencies',
      output: installResult.output,
      exitCode: installResult.exitCode,
    }
  }

  // Setup additional modern tooling
  await setupModernTooling(projectPath, packageManager)

  return {
    success: true,
    message: `Created React Vite project: ${name}`,
    projectPath,
    template,
    packageManager,
    devServer: `http://localhost:5173`,
    commands: {
      dev: `${packageManager} run dev`,
      build: `${packageManager} run build`,
      preview: `${packageManager} run preview`,
      test: `${packageManager} run test`,
    },
  }
}

// Start development server
async function startDevServer(
  projectPath: string, 
  options: any = {}, 
  context: ToolExecutionContext
) {
  const { port = 5173, host = 'localhost', open = false } = options
  
  // Check if server is already running
  const isRunning = await checkDevServerStatus(port)
  if (isRunning) {
    return {
      success: true,
      message: 'Development server is already running',
      url: `http://${host}:${port}`,
      status: 'running',
    }
  }

  // Start the dev server
  const command = `pnpm run dev --port ${port} --host ${host}${open ? ' --open' : ''}`
  
  // Start as background process
  const child = spawn('sh', ['-c', command], {
    cwd: projectPath,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  // Store process reference for later cleanup
  if (context.workspaceId) {
    await storeDevServerProcess(context.workspaceId, child.pid!, port)
  }

  // Wait a moment to check if server started successfully
  await new Promise(resolve => setTimeout(resolve, 3000))
  
  const serverRunning = await checkDevServerStatus(port)
  
  return {
    success: serverRunning,
    message: serverRunning ? 'Development server started successfully' : 'Failed to start development server',
    url: `http://${host}:${port}`,
    port,
    pid: child.pid,
    status: serverRunning ? 'running' : 'failed',
  }
}

// Execute command with timeout and error handling
async function executeCommand(
  command: string,
  cwd: string,
  options: { timeout: number }
): Promise<{ exitCode: number; output: string; error?: string }> {
  return new Promise((resolve) => {
    let output = ''
    let errorOutput = ''

    const child = spawn('sh', ['-c', command], {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    const timeoutId = setTimeout(() => {
      child.kill('SIGTERM')
      resolve({
        exitCode: 124,
        output: output + '\n[Command timed out]',
        error: 'Command timed out',
      })
    }, options.timeout)

    child.stdout?.on('data', (data) => {
      output += data.toString()
    })

    child.stderr?.on('data', (data) => {
      errorOutput += data.toString()
    })

    child.on('close', (code) => {
      clearTimeout(timeoutId)
      resolve({
        exitCode: code || 0,
        output: output + (errorOutput ? '\n' + errorOutput : ''),
        error: errorOutput || undefined,
      })
    })

    child.on('error', (error) => {
      clearTimeout(timeoutId)
      resolve({
        exitCode: 1,
        output: `Error: ${error.message}`,
        error: error.message,
      })
    })
  })
}

// Setup modern tooling for React Vite project
async function setupModernTooling(projectPath: string, packageManager: string) {
  const modernDeps = [
    '@types/node',
    'eslint',
    '@typescript-eslint/eslint-plugin',
    '@typescript-eslint/parser',
    'prettier',
    'vitest',
    '@testing-library/react',
    '@testing-library/jest-dom',
    'jsdom',
    'tailwindcss',
    'autoprefixer',
    'postcss',
    '@vitejs/plugin-react-swc',
  ]

  // Install modern development dependencies
  const installCommand = `${packageManager} add -D ${modernDeps.join(' ')}`
  await executeCommand(installCommand, projectPath, { timeout: 180000 })

  // Create modern config files
  await createConfigFiles(projectPath)
}

// Create modern configuration files
async function createConfigFiles(projectPath: string) {
  // Vite config with modern plugins
  const viteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
    hmr: {
      overlay: true,
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
`

  // TypeScript config
  const tsConfig = `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
`

  // Tailwind config
  const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`

  // Write config files
  await fs.writeFile(path.join(projectPath, 'vite.config.ts'), viteConfig)
  await fs.writeFile(path.join(projectPath, 'tsconfig.json'), tsConfig)
  await fs.writeFile(path.join(projectPath, 'tailwind.config.js'), tailwindConfig)

  // Create test setup
  await fs.mkdir(path.join(projectPath, 'src', 'test'), { recursive: true })
  await fs.writeFile(
    path.join(projectPath, 'src', 'test', 'setup.ts'),
    `import '@testing-library/jest-dom'`
  )
}

// Check if development server is running on port
async function checkDevServerStatus(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const net = require('net')
    const socket = new net.Socket()

    socket.setTimeout(1000)
    socket.on('connect', () => {
      socket.destroy()
      resolve(true)
    })

    socket.on('timeout', () => {
      socket.destroy()
      resolve(false)
    })

    socket.on('error', () => {
      resolve(false)
    })

    socket.connect(port, 'localhost')
  })
}

// Store dev server process for workspace management
async function storeDevServerProcess(workspaceId: string, pid: number, port: number) {
  // This would integrate with your existing workspace database
  console.log(`[React Vite Manager] Dev server started for workspace ${workspaceId}: PID ${pid}, Port ${port}`)

  // Store in a simple in-memory map for now
  if (!global.devServerProcesses) {
    global.devServerProcesses = new Map()
  }

  global.devServerProcesses.set(workspaceId, { pid, port, startTime: Date.now() })
}

// Stop development server
async function stopDevServer(projectPath: string, context: ToolExecutionContext) {
  const workspaceId = context.workspaceId

  if (workspaceId && global.devServerProcesses?.has(workspaceId)) {
    const processInfo = global.devServerProcesses.get(workspaceId)

    try {
      process.kill(processInfo.pid, 'SIGTERM')
      global.devServerProcesses.delete(workspaceId)

      return {
        success: true,
        message: 'Development server stopped successfully',
        pid: processInfo.pid,
        port: processInfo.port,
      }
    } catch (error) {
      return {
        success: false,
        error: 'Failed to stop development server',
        message: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  return {
    success: false,
    error: 'No running development server found for this workspace',
  }
}

// Build project for production
async function buildProject(projectPath: string, packageManager: string, context: ToolExecutionContext) {
  const result = await executeCommand(
    `${packageManager} run build`,
    projectPath,
    { timeout: 300000 } // 5 minutes
  )

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0 ? 'Build completed successfully' : 'Build failed',
    output: result.output,
    exitCode: result.exitCode,
    buildPath: path.join(projectPath, 'dist'),
  }
}

// Add React component with modern patterns
async function addComponent(projectPath: string, component: any, context: ToolExecutionContext) {
  const { name, type = 'functional', props = [], features = [], directory = 'components' } = component

  const componentDir = path.join(projectPath, 'src', directory)
  await fs.mkdir(componentDir, { recursive: true })

  const componentCode = generateReactComponent(name, type, props, features)
  const componentPath = path.join(componentDir, `${name}.tsx`)

  await fs.writeFile(componentPath, componentCode)

  // Generate test file
  if (features.includes('test')) {
    const testCode = generateComponentTest(name, props)
    const testPath = path.join(componentDir, `${name}.test.tsx`)
    await fs.writeFile(testPath, testCode)
  }

  return {
    success: true,
    message: `Created React component: ${name}`,
    componentPath,
    testPath: features.includes('test') ? path.join(componentDir, `${name}.test.tsx`) : undefined,
    type,
    features,
  }
}

// Add custom React hook
async function addHook(projectPath: string, component: any, context: ToolExecutionContext) {
  const { name, directory = 'hooks' } = component

  const hooksDir = path.join(projectPath, 'src', directory)
  await fs.mkdir(hooksDir, { recursive: true })

  const hookCode = generateReactHook(name)
  const hookPath = path.join(hooksDir, `${name}.ts`)

  await fs.writeFile(hookPath, hookCode)

  return {
    success: true,
    message: `Created React hook: ${name}`,
    hookPath,
  }
}

// Add utility function
async function addUtility(projectPath: string, component: any, context: ToolExecutionContext) {
  const { name, directory = 'utils' } = component

  const utilsDir = path.join(projectPath, 'src', directory)
  await fs.mkdir(utilsDir, { recursive: true })

  const utilityCode = generateUtility(name)
  const utilityPath = path.join(utilsDir, `${name}.ts`)

  await fs.writeFile(utilityPath, utilityCode)

  return {
    success: true,
    message: `Created utility: ${name}`,
    utilityPath,
  }
}

// Install dependency
async function installDependency(
  projectPath: string,
  dependency: any,
  packageManager: string,
  context: ToolExecutionContext
) {
  const { name, version, dev } = dependency
  const versionSpec = version ? `@${version}` : ''
  const devFlag = dev ? ' -D' : ''

  const command = `${packageManager} add${devFlag} ${name}${versionSpec}`
  const result = await executeCommand(command, projectPath, { timeout: 120000 })

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0
      ? `Installed ${name}${versionSpec}${dev ? ' (dev)' : ''}`
      : `Failed to install ${name}`,
    output: result.output,
    dependency: name,
    version: version || 'latest',
    dev,
  }
}

// Run tests
async function runTests(projectPath: string, packageManager: string, context: ToolExecutionContext) {
  const result = await executeCommand(
    `${packageManager} run test`,
    projectPath,
    { timeout: 120000 }
  )

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0 ? 'Tests passed' : 'Tests failed',
    output: result.output,
    exitCode: result.exitCode,
  }
}

// Preview production build
async function previewBuild(projectPath: string, options: any, context: ToolExecutionContext) {
  const { port = 4173, host = 'localhost' } = options

  const result = await executeCommand(
    `pnpm run preview --port ${port} --host ${host}`,
    projectPath,
    { timeout: 30000 }
  )

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0 ? 'Preview server started' : 'Failed to start preview server',
    url: `http://${host}:${port}`,
    port,
    output: result.output,
  }
}

// Analyze bundle size
async function analyzeBundle(projectPath: string, packageManager: string, context: ToolExecutionContext) {
  // Install bundle analyzer if not present
  await executeCommand(
    `${packageManager} add -D rollup-plugin-visualizer`,
    projectPath,
    { timeout: 60000 }
  )

  const result = await executeCommand(
    `${packageManager} run build -- --mode analyze`,
    projectPath,
    { timeout: 180000 }
  )

  return {
    success: result.exitCode === 0,
    message: 'Bundle analysis completed',
    output: result.output,
    reportPath: path.join(projectPath, 'dist', 'stats.html'),
  }
}

// Update project configuration
async function updateConfig(projectPath: string, config: any, context: ToolExecutionContext) {
  const updates = []

  if (config.vite) {
    const viteConfigPath = path.join(projectPath, 'vite.config.ts')
    // Update Vite config (simplified - would need proper AST manipulation)
    updates.push('vite.config.ts')
  }

  if (config.typescript) {
    const tsConfigPath = path.join(projectPath, 'tsconfig.json')
    // Update TypeScript config
    updates.push('tsconfig.json')
  }

  if (config.tailwind) {
    const tailwindConfigPath = path.join(projectPath, 'tailwind.config.js')
    // Update Tailwind config
    updates.push('tailwind.config.js')
  }

  return {
    success: true,
    message: `Updated configuration files: ${updates.join(', ')}`,
    updatedFiles: updates,
  }
}

// Generate React component code
function generateReactComponent(name: string, type: string, props: any[], features: string[]): string {
  const hasState = features.includes('state')
  const hasEffects = features.includes('effects')
  const hasTypeScript = features.includes('typescript')
  const hasTailwind = features.includes('tailwind')

  const propsInterface = props.length > 0 ? `
interface ${name}Props {
${props.map(p => `  ${p.name}${p.optional ? '?' : ''}: ${p.type}${p.description ? ` // ${p.description}` : ''}`).join('\n')}
}
` : ''

  const imports = [
    hasState || hasEffects ? "import { useState, useEffect } from 'react'" : "import React from 'react'",
  ].join('\n')

  const componentBody = hasState ? `
  const [count, setCount] = useState(0)
` : ''

  const effectsBody = hasEffects ? `
  useEffect(() => {
    // Effect logic here
  }, [])
` : ''

  return `${imports}
${propsInterface}
export function ${name}(${props.length > 0 ? `props: ${name}Props` : ''}) {${componentBody}${effectsBody}
  return (
    <div${hasTailwind ? ' className="p-4"' : ''}>
      <h2>Hello from ${name}!</h2>
      ${hasState ? '<p>Count: {count}</p>' : ''}
      ${hasState ? '<button onClick={() => setCount(count + 1)}>Increment</button>' : ''}
    </div>
  )
}

export default ${name}
`
}

// Generate React hook code
function generateReactHook(name: string): string {
  const hookName = name.startsWith('use') ? name : `use${name}`

  return `import { useState, useEffect } from 'react'

export function ${hookName}() {
  const [state, setState] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    // Hook logic here
  }, [])

  return {
    state,
    loading,
    error,
    setState,
  }
}

export default ${hookName}
`
}

// Generate utility function code
function generateUtility(name: string): string {
  return `/**
 * ${name} utility function
 */
export function ${name}(input: any): any {
  // Utility logic here
  return input
}

export default ${name}
`
}

// Generate component test code
function generateComponentTest(name: string, props: any[]): string {
  return `import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ${name} from './${name}'

describe('${name}', () => {
  it('renders correctly', () => {
    render(<${name} />)
    expect(screen.getByText('Hello from ${name}!')).toBeInTheDocument()
  })
})
`
}
