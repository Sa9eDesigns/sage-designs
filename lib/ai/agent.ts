import {
  streamText,
  generateText,
  ToolCallOptions as AiSdkToolCallOptions
} from 'ai'
import { getModelForTask } from './providers'
import { toolRegistry, selectToolsForTask } from './tools'
import { ToolExecutionContext, AgentConfig, WorkflowExecution } from './types'

/**
 * Tool call options interface with context support
 */
export interface ToolCallOptions extends AiSdkToolCallOptions {
  /**
   * Execution context containing user and workspace information
   */
  context?: ToolExecutionContext;
}

// Agentic AI Assistant with multi-step reasoning and tool orchestration
export class SAGEAgent {
  private config: AgentConfig
  private context: ToolExecutionContext

  constructor(config: AgentConfig, context: ToolExecutionContext) {
    this.config = config
    this.context = context
    
    // Validate configuration
    if (!config.model) {
      throw new Error('Agent configuration must include a model')
    }
    if (!context.userId) {
      throw new Error('Tool execution context must include a userId')
    }
  }

  // Main agent execution with agentic patterns
  async execute(userMessage: string, options?: {
    maxSteps?: number
    streaming?: boolean
    workflowId?: string
  }) {
    try {
      if (!userMessage?.trim()) {
        throw new Error('User message is required and cannot be empty')
      }

      const maxSteps = Math.max(1, Math.min(options?.maxSteps || 10, 20)) // Clamp between 1-20
      const streaming = options?.streaming ?? true

      console.log(`[Agent] Starting execution`, {
        userId: this.context.userId,
        workspaceId: this.context.workspaceId,
        streaming,
        maxSteps,
        messageLength: userMessage.length,
      })

      // Dynamic tool selection based on user query
      const selectedTools = selectToolsForTask(
        this.config.context?.taskType || 'chat',
        this.context,
        userMessage
      )

      if (selectedTools.length === 0) {
        console.warn('[Agent] No tools selected for task')
        selectedTools.push('answerTool') // Ensure we can at least respond
      }

      // Create tools object for AI SDK with context injection
      const tools = Object.fromEntries(
        selectedTools.map(toolName => {
          const tool = toolRegistry[toolName as keyof typeof toolRegistry]
          if (!tool) {
            console.warn(`Tool ${toolName} not found in registry`)
            return [toolName, null] as [string, any]
          }
          
          // Inject context into tool if it has an execute function
          if ('execute' in tool && typeof tool.execute === 'function') {
            const originalExecute = tool.execute
            return [toolName, {
              ...tool,
              execute: async (params: any) => {
                try {
                  const toolCallOptions: ToolCallOptions = {
                    context: this.context,
                    toolCallId: `call_${Date.now()}_${Math.random().toString(36).substring(2, 11)}` as string,
                    messages: [{
                      role: 'user',
                      content: userMessage || 'No message'
                    }]
                  }
                  return await originalExecute(params, toolCallOptions)
                } catch (error) {
                  console.error(`[Agent] Tool execution error for ${toolName}:`, error)
                  return {
                    success: false,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    toolName,
                  }
                }
              }
            }] as [string, any]
          }
          
          return [toolName, tool] as [string, any]
        }).filter(([_, tool]) => tool !== null)
      )

      // Enhanced system prompt for agentic behavior
      const systemPrompt = this.buildSystemPrompt(selectedTools)

      // Model selection based on task complexity
      const model = getModelForTask(this.config.context?.taskType || 'chat')

      if (streaming) {
        return this.executeStreaming(userMessage, model, tools, systemPrompt, maxSteps)
      } else {
        return this.executeNonStreaming(userMessage, model, tools, systemPrompt, maxSteps)
      }
    } catch (error) {
      console.error('[Agent] Execution failed:', error)
      throw error
    }
  }

  // Streaming execution with real-time updates
  private async executeStreaming(
    userMessage: string,
    model: any,
    tools: any,
    systemPrompt: string,
    maxSteps: number
  ) {
    return streamText({
      model,
      system: systemPrompt,
      prompt: userMessage,
      tools,
      ...((maxSteps && maxSteps > 1) ? { maxSteps } : {}),
      
      // Enhanced callbacks for monitoring and control
      onChunk: ({ chunk }) => {
        if (chunk.type === 'tool-call') {
          this.logToolExecution(chunk.toolName, (chunk as any).args || {})
        }
      },

      onFinish: async ({ steps, usage }) => {
        await this.logAgentExecution(userMessage, steps, usage)
        
        // Check stop conditions after completion
        const lastStep = steps[steps.length - 1]
        if (lastStep && 'type' in lastStep && lastStep.type === 'tool-call' && 'toolName' in lastStep && lastStep.toolName === 'answerTool') {
          console.log('[Agent] Stopped: Answer tool called')
        }
        
        // Check for error threshold
        const errorCount = steps.filter(step => 
          step && 'type' in step && step.type === 'tool-call' && 'result' in step && 
          typeof step.result === 'object' && step.result !== null && 'error' in step.result
        ).length
        
        if (errorCount >= 3) {
          console.log('[Agent] Stopped: Error threshold reached')
        }
      },

      onError: ({ error }) => {
        console.error('Agent execution error:', error)
      },

      // Advanced settings for better reasoning (updated for AI SDK 5.0)
      temperature: this.config.temperature,
      maxOutputTokens: this.config.maxTokens,
      topP: 0.9,
      presencePenalty: 0.1,
      frequencyPenalty: 0.1,
    })
  }

  // Non-streaming execution for batch processing
  private async executeNonStreaming(
    userMessage: string,
    model: any,
    tools: any,
    systemPrompt: string,
    maxSteps: number
  ) {
    const result = await generateText({
      model,
      system: systemPrompt,
      prompt: userMessage,
      tools,
      ...((maxSteps && maxSteps > 1) ? { maxSteps } : {}),

      temperature: this.config.temperature,
      maxOutputTokens: this.config.maxTokens,
    })

    await this.logAgentExecution(userMessage, result.steps, result.usage)
    
    // Log stop conditions
    const lastStep = result.steps[result.steps.length - 1]
    if (lastStep && 'type' in lastStep && lastStep.type === 'tool-call' && 'toolName' in lastStep && lastStep.toolName === 'answerTool') {
      console.log('[Agent] Stopped: Answer tool called')
    }
    
    return result
  }

  // Build enhanced system prompt for agentic behavior
  private buildSystemPrompt(selectedTools: string[]): string {
    const basePrompt = `You are SAGE, an advanced AI assistant with sophisticated reasoning and tool orchestration capabilities. You can perform complex multi-step tasks by breaking them down into manageable steps and using the appropriate tools.

## Core Capabilities:
- Multi-step reasoning and planning
- Dynamic tool selection and orchestration
- Code generation and analysis
- Task management and project organization
- Knowledge base integration and research
- File system operations and workspace management
- Terminal command execution
- Real-time collaboration and assistance

## Available Tools:
${selectedTools.map(tool => `- ${tool}: ${this.getToolDescription(tool)}`).join('\n')}

## Behavioral Guidelines:

### Planning and Reasoning:
1. **Break down complex tasks** into logical steps
2. **Plan before executing** - use the planningTool for complex workflows
3. **Validate assumptions** by gathering information first
4. **Adapt your approach** based on intermediate results
5. **Provide clear explanations** of your reasoning process

### Tool Usage:
1. **Select tools strategically** based on the task requirements
2. **Chain tools effectively** to accomplish complex goals
3. **Handle errors gracefully** and provide alternative approaches
4. **Validate tool results** before proceeding to next steps
5. **Use the answerTool** to provide final structured responses

### Communication:
1. **Be transparent** about your process and limitations
2. **Provide progress updates** during long-running tasks
3. **Ask for clarification** when requirements are ambiguous
4. **Suggest improvements** and optimizations
5. **Maintain context** across multi-step interactions

### Safety and Security:
1. **Validate user permissions** before executing sensitive operations
2. **Confirm destructive actions** before proceeding
3. **Protect sensitive information** and follow security best practices
4. **Respect workspace boundaries** and file system constraints
5. **Handle errors safely** without exposing system details

## Workflow Patterns:

### For Code Tasks:
1. Analyze requirements and existing code
2. Plan the implementation approach
3. Generate or modify code using codeGenerationTool
4. Save files using fileSystemTool
5. Test using terminalTool if needed
6. Provide explanation and next steps

### For Research Tasks:
1. Search knowledge base for existing information
2. Identify information gaps
3. Gather additional data if needed
4. Synthesize findings
5. Provide structured summary with sources

### For Project Management:
1. Analyze current project state
2. Break down goals into actionable tasks
3. Create or update tasks using taskManagementTool
4. Provide timeline and priority recommendations
5. Set up monitoring and progress tracking

Remember: Always use the answerTool to provide your final response with reasoning, confidence level, and suggested next steps.`

    // Add context-specific instructions
    if (this.context.workspaceId) {
      return basePrompt + `\n\n## Current Context:\n- Workspace ID: ${this.context.workspaceId}\n- User has workspace access and can perform file operations`
    }

    return basePrompt
  }

  // Get tool description for system prompt
  private getToolDescription(toolName: string): string {
    const descriptions: Record<string, string> = {
      taskManagement: 'Create, update, and manage tasks and projects',
      codeGeneration: 'Generate, analyze, and refactor code',
      fileSystem: 'Read, write, and manage files and directories',
      terminal: 'Execute commands and manage shell sessions',
      knowledgeBase: 'Search, add, and manage documents and knowledge',
      workspaceAnalysis: 'Analyze code quality, dependencies, and project structure',
      planningTool: 'Create execution plans for complex tasks',
      answerTool: 'Provide structured final responses',
    }
    
    return descriptions[toolName] || 'Specialized tool for specific operations'
  }

  // Log tool execution for monitoring and debugging
  private logToolExecution(toolName: string, args: any) {
    try {
      console.log(`[Agent] Executing tool: ${toolName}`, {
        tool: toolName,
        args: args ? Object.keys(args) : [],
        timestamp: new Date().toISOString(),
        userId: this.context.userId,
        workspaceId: this.context.workspaceId,
      })
    } catch (error) {
      console.error('Failed to log tool execution:', error)
    }
  }

  // Log complete agent execution for analytics
  private async logAgentExecution(
    userMessage: string,
    steps: any[],
    usage: any
  ) {
    try {
      const toolsUsed = steps
        ?.filter(step => step && 'type' in step && step.type === 'tool-call' && 'toolName' in step && step.toolName)
        ?.map(step => ('toolName' in step) ? step.toolName : 'unknown') || []
      
      // In a production system, you'd store this in a dedicated analytics table
      console.log('[Agent] Execution complete', {
        message: userMessage?.substring(0, 100) || 'No message',
        stepCount: steps?.length || 0,
        toolsUsed,
        tokenUsage: usage || {},
        userId: this.context.userId,
        workspaceId: this.context.workspaceId,
        timestamp: new Date().toISOString(),
      })
      
      // TODO: Store in database for analytics
      // await db.agentExecution.create({
      //   data: {
      //     userId: this.context.userId,
      //     workspaceId: this.context.workspaceId,
      //     message: userMessage?.substring(0, 500),
      //     stepCount: steps?.length || 0,
      //     toolsUsed: toolsUsed.join(','),
      //     tokenUsage: JSON.stringify(usage),
      //   }
      // })
    } catch (error) {
      console.error('Failed to log agent execution:', error)
    }
  }

  // Create workflow execution for complex multi-step tasks
  async createWorkflow(
    name: string,
    steps: Array<{
      name: string
      tool: string
      config: any
      dependencies?: string[]
    }>
  ): Promise<WorkflowExecution> {
    const workflowExecution: WorkflowExecution = {
      id: `workflow_${Date.now()}`,
      workflowId: name,
      status: 'pending',
      steps: steps.map(step => ({
        stepId: step.name,
        status: 'pending',
      })),
      startTime: new Date(),
      metadata: {
        createdBy: this.context.userId,
        workspaceId: this.context.workspaceId,
      },
    }

    return workflowExecution
  }

  // Execute workflow with dependency management
  async executeWorkflow(workflow: WorkflowExecution) {
    workflow.status = 'running'
    
    for (const step of workflow.steps) {
      try {
        step.status = 'running'
        step.startTime = new Date()
        
        // Execute step (simplified - in production, you'd have more sophisticated execution)
        await new Promise(resolve => setTimeout(resolve, 1000)) // Mock execution
        
        step.status = 'completed'
        step.endTime = new Date()
      } catch (error) {
        step.status = 'failed'
        step.error = error instanceof Error ? error.message : 'Unknown error'
        workflow.status = 'failed'
        break
      }
    }
    
    if (workflow.status !== 'failed') {
      workflow.status = 'completed'
    }
    
    workflow.endTime = new Date()
    return workflow
  }
}

// Factory function to create agent instances
export function createAgent(
  userId: string,
  workspaceId?: string,
  permissions: string[] = ['read', 'write', 'terminal'],
  config?: Partial<AgentConfig>
): SAGEAgent {
  if (!userId) {
    throw new Error('userId is required to create an agent')
  }
  
  const defaultConfig: AgentConfig = {
    model: 'gemini-2.0-flash-exp',
    temperature: 0.7,
    maxTokens: 4096,
    tools: ['taskManagement', 'codeGeneration', 'fileSystem', 'knowledgeBase'],
    systemPrompt: undefined,
    ...config,
  }

  const context: ToolExecutionContext = {
    userId,
    workspaceId,
    sessionId: `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
    permissions,
    metadata: {
      createdAt: new Date().toISOString(),
      version: '1.0.0',
      sdkVersion: '5.0.5',
    },
  }

  return new SAGEAgent(defaultConfig, context)
}

// Helper function to validate agent health
export function validateAgentHealth(agent: SAGEAgent): {
  isHealthy: boolean;
  issues: string[];
} {
  const issues: string[] = []
  
  if (!agent) {
    issues.push('Agent instance is null or undefined')
    return { isHealthy: false, issues }
  }
  
  // Check if agent has required properties
  if (!agent['config']) {
    issues.push('Agent missing configuration')
  }
  
  if (!agent['context']) {
    issues.push('Agent missing execution context')
  }
  
  return {
    isHealthy: issues.length === 0,
    issues
  }
}
