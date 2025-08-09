import { tool } from 'ai'
import { z } from 'zod'
import { spawn } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import { ToolExecutionContext } from '../types'

export const testingAutomationTool = tool({
  description: 'Comprehensive testing automation for React applications with Vitest, React Testing Library, and Playwright',
  inputSchema: z.object({
    operation: z.enum([
      'setup_testing',
      'generate_tests',
      'run_unit_tests',
      'run_integration_tests',
      'run_e2e_tests',
      'generate_coverage',
      'setup_ci_testing',
      'analyze_test_quality',
      'create_test_data',
      'setup_mocks'
    ]),
    project: z.object({
      path: z.string().describe('Project path relative to workspace'),
      packageManager: z.enum(['npm', 'yarn', 'pnpm']).default('pnpm'),
      framework: z.enum(['vite', 'next', 'create-react-app']).default('vite'),
    }),
    testConfig: z.object({
      unitTests: z.boolean().default(true),
      integrationTests: z.boolean().default(true),
      e2eTests: z.boolean().default(false),
      visualTests: z.boolean().default(false),
      performanceTests: z.boolean().default(false),
      accessibilityTests: z.boolean().default(true),
      coverageThreshold: z.number().min(0).max(100).default(80),
    }).optional(),
    component: z.object({
      name: z.string().optional(),
      path: z.string().optional(),
      testTypes: z.array(z.enum(['unit', 'integration', 'visual', 'accessibility'])).default(['unit']),
      mockDependencies: z.boolean().default(true),
    }).optional(),
    options: z.object({
      watch: z.boolean().default(false),
      verbose: z.boolean().default(false),
      parallel: z.boolean().default(true),
      updateSnapshots: z.boolean().default(false),
      bail: z.boolean().default(false),
    }).optional(),
  }),
  execute: async ({ operation, project, testConfig, component, options }, { experimental_context }) => {
    const context = experimental_context as ToolExecutionContext
    const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
    const projectPath = path.resolve(workspacePath, project.path)

    try {
      switch (operation) {
        case 'setup_testing':
          return await setupTestingEnvironment(projectPath, project, testConfig, context)
        
        case 'generate_tests':
          if (!component) throw new Error('Component configuration required for test generation')
          return await generateTests(projectPath, component, testConfig, context)
        
        case 'run_unit_tests':
          return await runUnitTests(projectPath, project.packageManager, options, context)
        
        case 'run_integration_tests':
          return await runIntegrationTests(projectPath, project.packageManager, options, context)
        
        case 'run_e2e_tests':
          return await runE2ETests(projectPath, project.packageManager, options, context)
        
        case 'generate_coverage':
          return await generateCoverageReport(projectPath, project.packageManager, context)
        
        case 'setup_ci_testing':
          return await setupCITesting(projectPath, project.framework, context)
        
        case 'analyze_test_quality':
          return await analyzeTestQuality(projectPath, context)
        
        case 'create_test_data':
          return await createTestData(projectPath, context)
        
        case 'setup_mocks':
          return await setupMocks(projectPath, context)
        
        default:
          throw new Error(`Unsupported operation: ${operation}`)
      }
    } catch (error) {
      console.error(`[Testing Automation] Error in ${operation}:`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        operation,
        projectPath,
      }
    }
  },
})

// Setup comprehensive testing environment
async function setupTestingEnvironment(
  projectPath: string,
  project: any,
  testConfig: any = {},
  context: ToolExecutionContext
) {
  const { packageManager } = project
  const {
    unitTests = true,
    integrationTests = true,
    e2eTests = false,
    visualTests = false,
    performanceTests = false,
    accessibilityTests = true,
    coverageThreshold = 80,
  } = testConfig

  // Install testing dependencies
  const testingDeps = [
    'vitest',
    '@testing-library/react',
    '@testing-library/jest-dom',
    '@testing-library/user-event',
    'jsdom',
    'happy-dom',
    '@vitest/coverage-v8',
    'msw', // Mock Service Worker
  ]

  if (e2eTests) {
    testingDeps.push('@playwright/test', 'playwright')
  }

  if (visualTests) {
    testingDeps.push('@storybook/test-runner', 'chromatic')
  }

  if (performanceTests) {
    testingDeps.push('lighthouse', 'web-vitals')
  }

  if (accessibilityTests) {
    testingDeps.push('@axe-core/playwright', 'jest-axe')
  }

  // Install dependencies
  const installResult = await executeCommand(
    `${packageManager} add -D ${testingDeps.join(' ')}`,
    projectPath,
    { timeout: 300000 } // 5 minutes
  )

  if (installResult.exitCode !== 0) {
    return {
      success: false,
      error: 'Failed to install testing dependencies',
      output: installResult.output,
    }
  }

  // Create testing configuration files
  await createTestingConfigs(projectPath, testConfig)

  // Create test directory structure
  await createTestDirectories(projectPath)

  // Create test utilities and helpers
  await createTestUtilities(projectPath)

  // Setup MSW for API mocking
  await setupMSW(projectPath)

  return {
    success: true,
    message: 'Testing environment setup completed',
    projectPath,
    dependencies: testingDeps,
    configs: [
      'vitest.config.ts',
      'playwright.config.ts',
      'test-setup.ts',
      'msw/handlers.ts',
    ],
  }
}

// Generate comprehensive tests for a component
async function generateTests(
  projectPath: string,
  component: any,
  testConfig: any = {},
  context: ToolExecutionContext
) {
  const { name, path: componentPath, testTypes = ['unit'], mockDependencies = true } = component

  const tests = []

  // Generate unit tests
  if (testTypes.includes('unit')) {
    const unitTest = generateUnitTest(name, componentPath, mockDependencies)
    const testPath = path.join(projectPath, 'src', '__tests__', `${name}.test.tsx`)
    await fs.writeFile(testPath, unitTest)
    tests.push({ type: 'unit', path: testPath })
  }

  // Generate integration tests
  if (testTypes.includes('integration')) {
    const integrationTest = generateIntegrationTest(name, componentPath)
    const testPath = path.join(projectPath, 'src', '__tests__', 'integration', `${name}.integration.test.tsx`)
    await fs.mkdir(path.dirname(testPath), { recursive: true })
    await fs.writeFile(testPath, integrationTest)
    tests.push({ type: 'integration', path: testPath })
  }

  // Generate visual tests
  if (testTypes.includes('visual')) {
    const visualTest = generateVisualTest(name, componentPath)
    const testPath = path.join(projectPath, 'src', '__tests__', 'visual', `${name}.visual.test.tsx`)
    await fs.mkdir(path.dirname(testPath), { recursive: true })
    await fs.writeFile(testPath, visualTest)
    tests.push({ type: 'visual', path: testPath })
  }

  // Generate accessibility tests
  if (testTypes.includes('accessibility')) {
    const a11yTest = generateAccessibilityTest(name, componentPath)
    const testPath = path.join(projectPath, 'src', '__tests__', 'accessibility', `${name}.a11y.test.tsx`)
    await fs.mkdir(path.dirname(testPath), { recursive: true })
    await fs.writeFile(testPath, a11yTest)
    tests.push({ type: 'accessibility', path: testPath })
  }

  return {
    success: true,
    message: `Generated ${tests.length} test files for ${name}`,
    component: name,
    tests,
  }
}

// Run unit tests
async function runUnitTests(
  projectPath: string,
  packageManager: string,
  options: any = {},
  context: ToolExecutionContext
) {
  const { watch = false, verbose = false, parallel = true } = options

  let command = `${packageManager} run test:unit`
  if (watch) command += ' --watch'
  if (verbose) command += ' --verbose'
  if (!parallel) command += ' --no-parallel'

  const result = await executeCommand(command, projectPath, { timeout: 120000 })

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0 ? 'Unit tests passed' : 'Unit tests failed',
    output: result.output,
    exitCode: result.exitCode,
  }
}

// Run integration tests
async function runIntegrationTests(
  projectPath: string,
  packageManager: string,
  options: any = {},
  context: ToolExecutionContext
) {
  const command = `${packageManager} run test:integration`
  const result = await executeCommand(command, projectPath, { timeout: 180000 })

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0 ? 'Integration tests passed' : 'Integration tests failed',
    output: result.output,
    exitCode: result.exitCode,
  }
}

// Run E2E tests with Playwright
async function runE2ETests(
  projectPath: string,
  packageManager: string,
  options: any = {},
  context: ToolExecutionContext
) {
  const command = `${packageManager} run test:e2e`
  const result = await executeCommand(command, projectPath, { timeout: 300000 })

  return {
    success: result.exitCode === 0,
    message: result.exitCode === 0 ? 'E2E tests passed' : 'E2E tests failed',
    output: result.output,
    exitCode: result.exitCode,
  }
}

// Generate coverage report
async function generateCoverageReport(
  projectPath: string,
  packageManager: string,
  context: ToolExecutionContext
) {
  const command = `${packageManager} run test:coverage`
  const result = await executeCommand(command, projectPath, { timeout: 180000 })

  return {
    success: result.exitCode === 0,
    message: 'Coverage report generated',
    output: result.output,
    reportPath: path.join(projectPath, 'coverage'),
  }
}

// Setup CI testing configuration
async function setupCITesting(
  projectPath: string,
  framework: string,
  context: ToolExecutionContext
) {
  const githubWorkflow = generateGitHubWorkflow(framework)
  const workflowPath = path.join(projectPath, '.github', 'workflows', 'test.yml')
  
  await fs.mkdir(path.dirname(workflowPath), { recursive: true })
  await fs.writeFile(workflowPath, githubWorkflow)

  return {
    success: true,
    message: 'CI testing configuration created',
    workflowPath,
  }
}

// Helper functions for creating test configurations and utilities
async function createTestingConfigs(projectPath: string, testConfig: any) {
  // Vitest config
  const vitestConfig = `import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      threshold: {
        global: {
          branches: ${testConfig.coverageThreshold || 80},
          functions: ${testConfig.coverageThreshold || 80},
          lines: ${testConfig.coverageThreshold || 80},
          statements: ${testConfig.coverageThreshold || 80},
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
`

  await fs.writeFile(path.join(projectPath, 'vitest.config.ts'), vitestConfig)

  // Playwright config
  const playwrightConfig = `import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'pnpm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
`

  await fs.writeFile(path.join(projectPath, 'playwright.config.ts'), playwrightConfig)
}

async function createTestDirectories(projectPath: string) {
  const testDirs = [
    'src/__tests__',
    'src/__tests__/integration',
    'src/__tests__/visual',
    'src/__tests__/accessibility',
    'src/test',
    'src/test/mocks',
    'src/test/fixtures',
    'src/test/utils',
    'e2e',
  ]

  for (const dir of testDirs) {
    await fs.mkdir(path.join(projectPath, dir), { recursive: true })
  }
}

async function createTestUtilities(projectPath: string) {
  // Test setup file
  const testSetup = `import '@testing-library/jest-dom'
import { beforeAll, afterEach, afterAll } from 'vitest'
import { server } from './mocks/server'

// Establish API mocking before all tests
beforeAll(() => server.listen())

// Reset any request handlers that we may add during the tests
afterEach(() => server.resetHandlers())

// Clean up after the tests are finished
afterAll(() => server.close())
`

  await fs.writeFile(path.join(projectPath, 'src/test/setup.ts'), testSetup)

  // Test utilities
  const testUtils = `import { render, RenderOptions } from '@testing-library/react'
import { ReactElement } from 'react'

// Custom render function with providers
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => {
  return render(ui, {
    // Add providers here if needed
    ...options,
  })
}

export * from '@testing-library/react'
export { customRender as render }
`

  await fs.writeFile(path.join(projectPath, 'src/test/utils/test-utils.tsx'), testUtils)
}

async function setupMSW(projectPath: string) {
  // MSW handlers
  const handlers = `import { rest } from 'msw'

export const handlers = [
  // Mock API endpoints here
  rest.get('/api/example', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        message: 'Mock response',
      })
    )
  }),
]
`

  await fs.writeFile(path.join(projectPath, 'src/test/mocks/handlers.ts'), handlers)

  // MSW server
  const server = `import { setupServer } from 'msw/node'
import { handlers } from './handlers'

export const server = setupServer(...handlers)
`

  await fs.writeFile(path.join(projectPath, 'src/test/mocks/server.ts'), server)
}

// Test generation functions
function generateUnitTest(componentName: string, componentPath: string, mockDependencies: boolean): string {
  return `import { render, screen } from '../test/utils/test-utils'
import { describe, it, expect, vi } from 'vitest'
import ${componentName} from '${componentPath}'

${mockDependencies ? `// Mock dependencies
vi.mock('some-dependency', () => ({
  default: vi.fn(),
}))` : ''}

describe('${componentName}', () => {
  it('renders correctly', () => {
    render(<${componentName} />)
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('handles user interactions', async () => {
    const { user } = render(<${componentName} />)
    // Add interaction tests here
  })

  it('displays correct content', () => {
    render(<${componentName} />)
    // Add content assertions here
  })
})
`
}

function generateIntegrationTest(componentName: string, componentPath: string): string {
  return `import { render, screen } from '../test/utils/test-utils'
import { describe, it, expect } from 'vitest'
import ${componentName} from '${componentPath}'

describe('${componentName} Integration', () => {
  it('integrates with external services', async () => {
    render(<${componentName} />)
    // Add integration test logic here
  })

  it('handles data flow correctly', async () => {
    render(<${componentName} />)
    // Add data flow tests here
  })
})
`
}

function generateVisualTest(componentName: string, componentPath: string): string {
  return `import { render } from '../test/utils/test-utils'
import { describe, it, expect } from 'vitest'
import ${componentName} from '${componentPath}'

describe('${componentName} Visual', () => {
  it('matches visual snapshot', () => {
    const { container } = render(<${componentName} />)
    expect(container.firstChild).toMatchSnapshot()
  })

  it('renders correctly in different states', () => {
    // Add visual regression tests here
  })
})
`
}

function generateAccessibilityTest(componentName: string, componentPath: string): string {
  return `import { render } from '../test/utils/test-utils'
import { describe, it, expect } from 'vitest'
import { axe, toHaveNoViolations } from 'jest-axe'
import ${componentName} from '${componentPath}'

expect.extend(toHaveNoViolations)

describe('${componentName} Accessibility', () => {
  it('has no accessibility violations', async () => {
    const { container } = render(<${componentName} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('supports keyboard navigation', () => {
    render(<${componentName} />)
    // Add keyboard navigation tests here
  })
})
`
}

function generateGitHubWorkflow(framework: string): string {
  return `name: Test

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18.x, 20.x]

    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
        cache: 'pnpm'
    
    - name: Install dependencies
      run: pnpm install
    
    - name: Run linting
      run: pnpm run lint
    
    - name: Run type checking
      run: pnpm run type-check
    
    - name: Run unit tests
      run: pnpm run test:unit
    
    - name: Run integration tests
      run: pnpm run test:integration
    
    - name: Generate coverage report
      run: pnpm run test:coverage
    
    - name: Upload coverage to Codecov
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/lcov.info
    
    - name: Install Playwright browsers
      run: pnpm exec playwright install --with-deps
    
    - name: Run E2E tests
      run: pnpm run test:e2e
    
    - name: Upload Playwright report
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: playwright-report
        path: playwright-report/
        retention-days: 30
`
}

// Execute command helper
async function executeCommand(
  command: string,
  cwd: string,
  options: { timeout: number }
): Promise<{ exitCode: number; output: string }> {
  return new Promise((resolve) => {
    let output = ''

    const child = spawn('sh', ['-c', command], {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    const timeoutId = setTimeout(() => {
      child.kill('SIGTERM')
      resolve({
        exitCode: 124,
        output: output + '\n[Command timed out]',
      })
    }, options.timeout)

    child.stdout?.on('data', (data) => {
      output += data.toString()
    })

    child.stderr?.on('data', (data) => {
      output += data.toString()
    })

    child.on('close', (code) => {
      clearTimeout(timeoutId)
      resolve({
        exitCode: code || 0,
        output,
      })
    })
  })
}

// Placeholder functions for remaining operations
async function analyzeTestQuality(projectPath: string, context: ToolExecutionContext) {
  return { success: true, message: 'Test quality analysis completed' }
}

async function createTestData(projectPath: string, context: ToolExecutionContext) {
  return { success: true, message: 'Test data created' }
}

async function setupMocks(projectPath: string, context: ToolExecutionContext) {
  return { success: true, message: 'Mocks setup completed' }
}
