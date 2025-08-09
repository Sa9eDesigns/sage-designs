import { tool } from 'ai'
import { z } from 'zod'
import { promises as fs } from 'fs'
import path from 'path'
import { ToolExecutionContext } from '../types'

export const reactComponentGeneratorTool = tool({
  description: 'Generate modern React components with TypeScript, hooks, and best practices',
  inputSchema: z.object({
    component: z.object({
      name: z.string().describe('Component name in PascalCase'),
      type: z.enum(['functional', 'class', 'hook', 'context', 'hoc']).default('functional'),
      description: z.string().optional().describe('Component description'),
      directory: z.string().default('components').describe('Directory within src/'),
    }),
    props: z.array(z.object({
      name: z.string(),
      type: z.string(),
      optional: z.boolean().default(false),
      defaultValue: z.string().optional(),
      description: z.string().optional(),
    })).default([]),
    features: z.array(z.enum([
      'state',
      'effects', 
      'context',
      'memo',
      'forwardRef',
      'suspense',
      'errorBoundary',
      'typescript',
      'tailwind',
      'styled-components',
      'framer-motion',
      'tests',
      'storybook'
    ])).default(['typescript']),
    styling: z.object({
      framework: z.enum(['tailwind', 'styled-components', 'css-modules', 'emotion']).default('tailwind'),
      theme: z.enum(['light', 'dark', 'auto']).default('auto'),
      responsive: z.boolean().default(true),
    }).optional(),
    accessibility: z.object({
      ariaLabels: z.boolean().default(true),
      keyboardNavigation: z.boolean().default(true),
      screenReader: z.boolean().default(true),
    }).default({}),
    patterns: z.array(z.enum([
      'compound-component',
      'render-props',
      'custom-hooks',
      'provider-pattern',
      'observer-pattern',
      'command-pattern'
    ])).default([]),
  }),
  execute: async ({ component, props, features, styling, accessibility, patterns }, { experimental_context }) => {
    const context = experimental_context as ToolExecutionContext
    const workspacePath = process.env.WORKSPACE_PATH || process.cwd()
    
    try {
      const result = await generateReactComponent({
        component,
        props,
        features,
        styling,
        accessibility,
        patterns,
        workspacePath,
        context,
      })

      return result
    } catch (error) {
      console.error('[React Component Generator] Error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        component: component.name,
      }
    }
  },
})

interface GenerateComponentOptions {
  component: any
  props: any[]
  features: string[]
  styling?: any
  accessibility?: any
  patterns: string[]
  workspacePath: string
  context: ToolExecutionContext
}

async function generateReactComponent(options: GenerateComponentOptions) {
  const { component, props, features, styling, accessibility, patterns, workspacePath } = options
  const { name, type, description, directory } = component

  // Create component directory
  const componentDir = path.join(workspacePath, 'src', directory, name)
  await fs.mkdir(componentDir, { recursive: true })

  const files: string[] = []

  // Generate main component file
  const componentCode = generateComponentCode(name, type, props, features, styling, accessibility, patterns)
  const componentPath = path.join(componentDir, `${name}.tsx`)
  await fs.writeFile(componentPath, componentCode)
  files.push(`${directory}/${name}/${name}.tsx`)

  // Generate types file if TypeScript
  if (features.includes('typescript')) {
    const typesCode = generateTypesCode(name, props)
    const typesPath = path.join(componentDir, `${name}.types.ts`)
    await fs.writeFile(typesPath, typesCode)
    files.push(`${directory}/${name}/${name}.types.ts`)
  }

  // Generate styles file
  if (styling?.framework === 'styled-components') {
    const stylesCode = generateStyledComponentsCode(name)
    const stylesPath = path.join(componentDir, `${name}.styles.ts`)
    await fs.writeFile(stylesPath, stylesCode)
    files.push(`${directory}/${name}/${name}.styles.ts`)
  } else if (styling?.framework === 'css-modules') {
    const cssCode = generateCSSModulesCode(name)
    const cssPath = path.join(componentDir, `${name}.module.css`)
    await fs.writeFile(cssPath, cssCode)
    files.push(`${directory}/${name}/${name}.module.css`)
  }

  // Generate test file
  if (features.includes('tests')) {
    const testCode = generateTestCode(name, props, features)
    const testPath = path.join(componentDir, `${name}.test.tsx`)
    await fs.writeFile(testPath, testCode)
    files.push(`${directory}/${name}/${name}.test.tsx`)
  }

  // Generate Storybook story
  if (features.includes('storybook')) {
    const storyCode = generateStoryCode(name, props)
    const storyPath = path.join(componentDir, `${name}.stories.tsx`)
    await fs.writeFile(storyPath, storyCode)
    files.push(`${directory}/${name}/${name}.stories.tsx`)
  }

  // Generate index file for clean imports
  const indexCode = generateIndexCode(name, features)
  const indexPath = path.join(componentDir, 'index.ts')
  await fs.writeFile(indexPath, indexCode)
  files.push(`${directory}/${name}/index.ts`)

  return {
    success: true,
    message: `Generated React component: ${name}`,
    component: {
      name,
      type,
      description,
      directory: componentDir,
      files,
      features,
      patterns,
    },
    usage: generateUsageExample(name, props),
  }
}

function generateComponentCode(
  name: string,
  type: string,
  props: any[],
  features: string[],
  styling: any,
  accessibility: any,
  patterns: string[]
): string {
  const imports = generateImports(features, styling)
  const propsInterface = generatePropsInterface(name, props, features)
  const componentBody = generateComponentBody(name, type, props, features, styling, accessibility, patterns)

  return `${imports}

${propsInterface}

${componentBody}

export default ${name}
`
}

function generateImports(features: string[], styling: any): string {
  const imports = ['import React']
  
  if (features.includes('state') || features.includes('effects')) {
    imports[0] += ', { '
    const hooks = []
    if (features.includes('state')) hooks.push('useState')
    if (features.includes('effects')) hooks.push('useEffect')
    if (features.includes('context')) hooks.push('useContext')
    if (features.includes('memo')) hooks.push('memo')
    if (features.includes('forwardRef')) hooks.push('forwardRef')
    imports[0] += hooks.join(', ') + ' }'
  }
  
  imports[0] += " from 'react'"

  if (styling?.framework === 'styled-components') {
    imports.push("import styled from 'styled-components'")
  }

  if (features.includes('framer-motion')) {
    imports.push("import { motion } from 'framer-motion'")
  }

  return imports.join('\n')
}

function generatePropsInterface(name: string, props: any[], features: string[]): string {
  if (props.length === 0) return ''

  const propsLines = props.map(prop => {
    const optional = prop.optional ? '?' : ''
    const comment = prop.description ? ` /** ${prop.description} */\n  ` : ''
    return `${comment}${prop.name}${optional}: ${prop.type}`
  })

  return `interface ${name}Props {
  ${propsLines.join('\n  ')}
}`
}

function generateComponentBody(
  name: string,
  type: string,
  props: any[],
  features: string[],
  styling: any,
  accessibility: any,
  patterns: string[]
): string {
  const hasProps = props.length > 0
  const propsParam = hasProps ? `props: ${name}Props` : ''
  
  let componentStart = `export function ${name}(${propsParam}) {`
  
  if (features.includes('forwardRef')) {
    componentStart = `export const ${name} = forwardRef<HTMLDivElement, ${name}Props>((${propsParam}, ref) => {`
  }

  const stateLogic = features.includes('state') ? generateStateLogic() : ''
  const effectsLogic = features.includes('effects') ? generateEffectsLogic() : ''
  const jsxContent = generateJSXContent(name, props, features, styling, accessibility)

  const componentEnd = features.includes('forwardRef') ? '})\n\n' + name + '.displayName = "' + name + '"' : '}'

  return `${componentStart}
${stateLogic}${effectsLogic}
  return (
${jsxContent}
  )
${componentEnd}`
}

function generateStateLogic(): string {
  return `  const [state, setState] = useState(null)
`
}

function generateEffectsLogic(): string {
  return `  useEffect(() => {
    // Component effects
  }, [])
`
}

function generateJSXContent(name: string, props: any[], features: string[], styling: any, accessibility: any): string {
  const className = styling?.framework === 'tailwind' ? ' className="p-4 rounded-lg"' : ''
  const ariaLabel = accessibility?.ariaLabels ? ` aria-label="${name} component"` : ''
  
  return `    <div${className}${ariaLabel}>
      <h2>Hello from ${name}!</h2>
      {/* Component content */}
    </div>`
}

function generateTypesCode(name: string, props: any[]): string {
  return `export interface ${name}Props {
${props.map(p => `  ${p.name}${p.optional ? '?' : ''}: ${p.type}`).join('\n')}
}

export type ${name}Ref = HTMLDivElement
`
}

function generateStyledComponentsCode(name: string): string {
  return `import styled from 'styled-components'

export const ${name}Container = styled.div\`
  padding: 1rem;
  border-radius: 0.5rem;
  background-color: \${props => props.theme.colors.background};
\`
`
}

function generateCSSModulesCode(name: string): string {
  return `.container {
  padding: 1rem;
  border-radius: 0.5rem;
  background-color: var(--background-color);
}

.title {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
}
`
}

function generateTestCode(name: string, props: any[], features: string[]): string {
  return `import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ${name} from './${name}'

describe('${name}', () => {
  it('renders correctly', () => {
    render(<${name} />)
    expect(screen.getByLabelText('${name} component')).toBeInTheDocument()
  })

  it('displays the correct content', () => {
    render(<${name} />)
    expect(screen.getByText('Hello from ${name}!')).toBeInTheDocument()
  })
})
`
}

function generateStoryCode(name: string, props: any[]): string {
  return `import type { Meta, StoryObj } from '@storybook/react'
import ${name} from './${name}'

const meta: Meta<typeof ${name}> = {
  title: 'Components/${name}',
  component: ${name},
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {},
}
`
}

function generateIndexCode(name: string, features: string[]): string {
  const exports = [`export { default } from './${name}'`]
  
  if (features.includes('typescript')) {
    exports.push(`export type { ${name}Props } from './${name}.types'`)
  }

  return exports.join('\n') + '\n'
}

function generateUsageExample(name: string, props: any[]): string {
  const propsExample = props.length > 0 
    ? ' ' + props.map(p => `${p.name}={${p.defaultValue || 'value'}}`).join(' ') + ' '
    : ''

  return `import ${name} from '@/components/${name}'

function App() {
  return (
    <${name}${propsExample}/>
  )
}
`
}
