#!/usr/bin/env tsx

/**
 * Validation script for the Autonomous Development Workspace
 * Checks all components, APIs, and configurations are properly set up
 */

import { promises as fs } from 'fs'
import path from 'path'

interface ValidationResult {
  component: string
  status: 'pass' | 'fail' | 'warning'
  message: string
  details?: string[]
}

class WorkspaceValidator {
  private results: ValidationResult[] = []
  private workspaceRoot: string

  constructor() {
    this.workspaceRoot = process.cwd()
  }

  async validate(): Promise<void> {
    console.log('🤖 Validating Autonomous Development Workspace...\n')

    await this.validateComponents()
    await this.validateAPIs()
    await this.validateTools()
    await this.validateConfigurations()
    await this.validateDocumentation()

    this.printResults()
  }

  private async validateComponents(): Promise<void> {
    console.log('📦 Validating React Components...')

    const components = [
      'components/workspace/autonomous-dev-workspace.tsx',
      'components/workspace/react-project-manager.tsx',
      'components/workspace/dev-server-manager.tsx',
      'components/workspace/ai-assistant.tsx',
    ]

    for (const component of components) {
      await this.checkFile(component, 'Component')
    }

    // Check for proper exports
    await this.validateExports()
  }

  private async validateAPIs(): Promise<void> {
    console.log('🔌 Validating API Endpoints...')

    const apis = [
      'app/api/workspace/dev-servers/route.ts',
      'app/api/workspace/react-projects/route.ts',
      'app/api/workspace/stats/route.ts',
      'app/api/workspace/autonomous-tasks/route.ts',
    ]

    for (const api of apis) {
      await this.checkFile(api, 'API Endpoint')
    }
  }

  private async validateTools(): Promise<void> {
    console.log('🛠️ Validating AI Tools...')

    const tools = [
      'lib/ai/tools/react-vite-manager.ts',
      'lib/ai/tools/react-component-generator.ts',
      'lib/ai/tools/testing-automation.ts',
      'lib/ai/tools/index.ts',
    ]

    for (const tool of tools) {
      await this.checkFile(tool, 'AI Tool')
    }

    // Validate tool registry
    await this.validateToolRegistry()
  }

  private async validateConfigurations(): Promise<void> {
    console.log('⚙️ Validating Configurations...')

    const configs = [
      'config/production-deployment.ts',
      'app/autonomous-workspace/page.tsx',
    ]

    for (const config of configs) {
      await this.checkFile(config, 'Configuration')
    }
  }

  private async validateDocumentation(): Promise<void> {
    console.log('📚 Validating Documentation...')

    const docs = [
      'README-AUTONOMOUS-WORKSPACE.md',
      'examples/autonomous-react-development.md',
    ]

    for (const doc of docs) {
      await this.checkFile(doc, 'Documentation')
    }
  }

  private async checkFile(filePath: string, type: string): Promise<void> {
    const fullPath = path.join(this.workspaceRoot, filePath)
    
    try {
      const stats = await fs.stat(fullPath)
      
      if (stats.isFile()) {
        const content = await fs.readFile(fullPath, 'utf-8')
        
        if (content.length === 0) {
          this.results.push({
            component: filePath,
            status: 'warning',
            message: `${type} file is empty`,
          })
        } else {
          this.results.push({
            component: filePath,
            status: 'pass',
            message: `${type} exists and has content`,
          })
        }
      }
    } catch (error) {
      this.results.push({
        component: filePath,
        status: 'fail',
        message: `${type} file not found`,
        details: [error instanceof Error ? error.message : 'Unknown error'],
      })
    }
  }

  private async validateExports(): Promise<void> {
    try {
      const aiAssistantPath = path.join(this.workspaceRoot, 'components/workspace/ai-assistant.tsx')
      const content = await fs.readFile(aiAssistantPath, 'utf-8')
      
      if (content.includes('export function WorkspaceAIAssistant')) {
        this.results.push({
          component: 'AI Assistant Export',
          status: 'pass',
          message: 'WorkspaceAIAssistant is properly exported',
        })
      } else {
        this.results.push({
          component: 'AI Assistant Export',
          status: 'fail',
          message: 'WorkspaceAIAssistant export not found',
        })
      }
    } catch (error) {
      this.results.push({
        component: 'AI Assistant Export',
        status: 'fail',
        message: 'Could not validate exports',
      })
    }
  }

  private async validateToolRegistry(): Promise<void> {
    try {
      const toolsIndexPath = path.join(this.workspaceRoot, 'lib/ai/tools/index.ts')
      const content = await fs.readFile(toolsIndexPath, 'utf-8')
      
      const requiredTools = [
        'reactViteManager',
        'reactComponentGenerator',
        'testingAutomation',
      ]

      const missingTools = requiredTools.filter(tool => !content.includes(tool))
      
      if (missingTools.length === 0) {
        this.results.push({
          component: 'Tool Registry',
          status: 'pass',
          message: 'All required tools are registered',
        })
      } else {
        this.results.push({
          component: 'Tool Registry',
          status: 'fail',
          message: 'Missing tools in registry',
          details: missingTools,
        })
      }
    } catch (error) {
      this.results.push({
        component: 'Tool Registry',
        status: 'fail',
        message: 'Could not validate tool registry',
      })
    }
  }

  private printResults(): void {
    console.log('\n📊 Validation Results:\n')

    const passed = this.results.filter(r => r.status === 'pass').length
    const failed = this.results.filter(r => r.status === 'fail').length
    const warnings = this.results.filter(r => r.status === 'warning').length

    // Group results by status
    const groupedResults = {
      pass: this.results.filter(r => r.status === 'pass'),
      fail: this.results.filter(r => r.status === 'fail'),
      warning: this.results.filter(r => r.status === 'warning'),
    }

    // Print summary
    console.log(`✅ Passed: ${passed}`)
    console.log(`❌ Failed: ${failed}`)
    console.log(`⚠️  Warnings: ${warnings}`)
    console.log(`📈 Total: ${this.results.length}\n`)

    // Print detailed results
    if (groupedResults.fail.length > 0) {
      console.log('❌ Failed Components:')
      groupedResults.fail.forEach(result => {
        console.log(`  • ${result.component}: ${result.message}`)
        if (result.details) {
          result.details.forEach(detail => console.log(`    - ${detail}`))
        }
      })
      console.log('')
    }

    if (groupedResults.warning.length > 0) {
      console.log('⚠️  Warnings:')
      groupedResults.warning.forEach(result => {
        console.log(`  • ${result.component}: ${result.message}`)
      })
      console.log('')
    }

    if (groupedResults.pass.length > 0) {
      console.log('✅ Passed Components:')
      groupedResults.pass.forEach(result => {
        console.log(`  • ${result.component}: ${result.message}`)
      })
      console.log('')
    }

    // Final status
    if (failed === 0) {
      console.log('🎉 All validations passed! The Autonomous Development Workspace is ready for use.')
    } else {
      console.log('🔧 Some validations failed. Please fix the issues above before using the workspace.')
      process.exit(1)
    }
  }
}

// Run validation if this script is executed directly
if (require.main === module) {
  const validator = new WorkspaceValidator()
  validator.validate().catch(error => {
    console.error('❌ Validation failed:', error)
    process.exit(1)
  })
}

export { WorkspaceValidator }
