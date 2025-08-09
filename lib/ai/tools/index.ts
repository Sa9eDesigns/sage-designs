import { tool } from 'ai'
import { z } from 'zod'
import { taskManagementTool } from './task-management'
import { codeGenerationTool } from './code-generation'
import { fileSystemTool } from './file-system'
import { terminalTool } from './terminal'
import { knowledgeBaseTool } from './knowledge-base'
import { workspaceAnalysisTool } from './workspace-analysis'
import { webBrowsingTools } from './web-search'
import { reactViteManagerTool } from './react-vite-manager'
import { reactComponentGeneratorTool } from './react-component-generator'
import { testingAutomationTool } from './testing-automation'
import { ToolExecutionContext } from '../types'

// Tool registry with dynamic selection capabilities
export const toolRegistry = {
  // Core productivity tools
  taskManagement: taskManagementTool,
  codeGeneration: codeGenerationTool,
  fileSystem: fileSystemTool,
  terminal: terminalTool,
  knowledgeBase: knowledgeBaseTool,
  workspaceAnalysis: workspaceAnalysisTool,

  // React development tools
  reactViteManager: reactViteManagerTool,
  reactComponentGenerator: reactComponentGeneratorTool,
  testingAutomation: testingAutomationTool,

  // Web browsing tools
  ...webBrowsingTools,

  // Meta tool for planning and orchestration
  planningTool: tool({
    description: 'Create execution plans for complex multi-step tasks',
    inputSchema: z.object({
      goal: z.string().describe('The main goal to achieve'),
      context: z.object({
        workspaceId: z.string().optional(),
        availableTools: z.array(z.string()),
        constraints: z.array(z.string()).optional(),
      }),
      complexity: z.enum(['low', 'medium', 'high']).default('medium'),
    }),
    execute: async ({ goal, context, complexity }, executionContext?: any) => {
      const ctx = executionContext?.context as ToolExecutionContext | undefined
      
      // Generate execution plan based on goal and available tools
      const plan = {
        id: `plan_${Date.now()}`,
        goal,
        steps: await generateExecutionSteps(goal, context, complexity),
        estimatedDuration: calculateEstimatedDuration(complexity),
        requiredTools: identifyRequiredTools(goal, context.availableTools),
        risks: identifyPotentialRisks(goal, complexity),
        userId: ctx?.userId,
        workspaceId: ctx?.workspaceId,
      }

      return {
        success: true,
        plan,
        message: `Created execution plan with ${plan.steps.length} steps`,
      }
    },
  }),

  // Answer tool for structured responses
  answerTool: tool({
    description: 'Provide structured answers to user queries',
    inputSchema: z.object({
      answer: z.string().describe('The main answer to the user query'),
      reasoning: z.string().describe('Explanation of the reasoning process'),
      confidence: z.number().min(0).max(1).describe('Confidence level in the answer'),
      sources: z.array(z.object({
        type: z.enum(['tool_result', 'knowledge_base', 'analysis', 'computation']),
        description: z.string(),
        relevance: z.number().min(0).max(1),
      })).optional(),
      nextSteps: z.array(z.string()).optional().describe('Suggested next actions'),
    }),
    execute: async ({ answer, reasoning, confidence, sources, nextSteps }, executionContext?: any) => {
      const ctx = executionContext?.context as ToolExecutionContext | undefined
      
      // Log the final answer for analytics
      console.log('[Agent] Final Answer', {
        answer: answer.substring(0, 100),
        confidence,
        sourcesCount: sources?.length || 0,
        userId: ctx?.userId,
        workspaceId: ctx?.workspaceId,
        timestamp: new Date().toISOString(),
      })
      
      return {
        success: true,
        answer,
        reasoning,
        confidence,
        sources,
        nextSteps,
        completed: true, // Signal that the agent should stop
      }
    },
  }),
} as const

// Dynamic tool selection based on context and task
export function selectToolsForTask(
  taskType: string,
  context: ToolExecutionContext,
  userQuery: string
): string[] {
  const baseTool = ['answerTool'] // Always include answer tool
  
  // Analyze query to determine required tools
  const queryLower = userQuery.toLowerCase()
  const selectedTools: string[] = [...baseTool]

  // Task management keywords
  if (queryLower.includes('task') || queryLower.includes('todo') || 
      queryLower.includes('project') || queryLower.includes('deadline')) {
    selectedTools.push('taskManagement')
  }

  // Code-related keywords
  if (queryLower.includes('code') || queryLower.includes('function') ||
      queryLower.includes('class') || queryLower.includes('debug') ||
      queryLower.includes('implement') || queryLower.includes('refactor')) {
    selectedTools.push('codeGeneration', 'fileSystem')
  }

  // React/Vite development keywords
  if (queryLower.includes('react') || queryLower.includes('vite') ||
      queryLower.includes('component') || queryLower.includes('jsx') ||
      queryLower.includes('tsx') || queryLower.includes('hook') ||
      queryLower.includes('dev server') || queryLower.includes('development server') ||
      queryLower.includes('preview') || queryLower.includes('build')) {
    selectedTools.push('reactViteManager', 'reactComponentGenerator', 'fileSystem', 'terminal')
  }

  // File operations
  if (queryLower.includes('file') || queryLower.includes('directory') || 
      queryLower.includes('folder') || queryLower.includes('save') ||
      queryLower.includes('create') || queryLower.includes('delete')) {
    selectedTools.push('fileSystem')
  }

  // Terminal/command operations
  if (queryLower.includes('run') || queryLower.includes('execute') || 
      queryLower.includes('command') || queryLower.includes('terminal') ||
      queryLower.includes('install') || queryLower.includes('build')) {
    selectedTools.push('terminal')
  }

  // Knowledge/research operations
  if (queryLower.includes('search') || queryLower.includes('find') ||
      queryLower.includes('research') || queryLower.includes('document') ||
      queryLower.includes('knowledge') || queryLower.includes('learn')) {
    selectedTools.push('knowledgeBase')
  }

  // Web browsing operations
  if (queryLower.includes('web') || queryLower.includes('website') ||
      queryLower.includes('url') || queryLower.includes('browse') ||
      queryLower.includes('scrape') || queryLower.includes('screenshot') ||
      queryLower.includes('google') || queryLower.includes('bing') ||
      queryLower.includes('internet') || queryLower.includes('online')) {
    selectedTools.push('webSearch', 'webScrape')
  }

  // Analysis operations
  if (queryLower.includes('analyze') || queryLower.includes('review') || 
      queryLower.includes('audit') || queryLower.includes('performance') ||
      queryLower.includes('security') || queryLower.includes('quality')) {
    selectedTools.push('workspaceAnalysis')
  }

  // Complex tasks that need planning
  if (queryLower.includes('plan') || queryLower.includes('strategy') || 
      queryLower.includes('workflow') || queryLower.includes('process') ||
      selectedTools.length > 3) {
    selectedTools.push('planningTool')
  }

  return Array.from(new Set(selectedTools)) // Remove duplicates
}

// Helper functions for planning tool
async function generateExecutionSteps(
  goal: string, 
  context: any, 
  complexity: string
): Promise<Array<{ id: string; description: string; tool: string; dependencies?: string[] }>> {
  // This would typically use an LLM to generate steps
  // For now, return a basic structure
  const steps = [
    {
      id: 'step_1',
      description: 'Analyze the current state and requirements',
      tool: 'workspaceAnalysis',
    },
    {
      id: 'step_2',
      description: 'Execute the main task',
      tool: 'codeGeneration', // This would be determined dynamically
      dependencies: ['step_1'],
    },
    {
      id: 'step_3',
      description: 'Verify and test the results',
      tool: 'terminal',
      dependencies: ['step_2'],
    },
  ]

  return steps
}

function calculateEstimatedDuration(complexity: string): number {
  switch (complexity) {
    case 'low': return 5 // 5 minutes
    case 'medium': return 15 // 15 minutes
    case 'high': return 45 // 45 minutes
    default: return 15
  }
}

function identifyRequiredTools(goal: string, availableTools: string[]): string[] {
  // Simple keyword-based tool identification
  const goalLower = goal.toLowerCase()
  const required: string[] = []

  if (goalLower.includes('code')) required.push('codeGeneration')
  if (goalLower.includes('file')) required.push('fileSystem')
  if (goalLower.includes('task')) required.push('taskManagement')
  if (goalLower.includes('terminal')) required.push('terminal')
  if (goalLower.includes('search')) required.push('knowledgeBase')
  if (goalLower.includes('analyze')) required.push('workspaceAnalysis')
  if (goalLower.includes('web') || goalLower.includes('browse') || goalLower.includes('scrape')) {
    required.push('webSearch', 'webScrape')
  }

  return required.filter(tool => availableTools.includes(tool))
}

function identifyPotentialRisks(goal: string, complexity: string): string[] {
  const risks: string[] = []

  if (complexity === 'high') {
    risks.push('High complexity may require multiple iterations')
    risks.push('May need additional user input during execution')
  }

  if (goal.toLowerCase().includes('delete') || goal.toLowerCase().includes('remove')) {
    risks.push('Destructive operations - ensure backups exist')
  }

  if (goal.toLowerCase().includes('install') || goal.toLowerCase().includes('update')) {
    risks.push('System modifications may affect other components')
  }

  return risks
}
