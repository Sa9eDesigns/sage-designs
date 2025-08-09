import { GoogleGenerativeAI } from '@google/generative-ai'
import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'

// Initialize AI clients
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export type AIModel = 'gemini-2.0-flash-exp' | 'gpt-4' | 'gpt-4-turbo' | 'claude-3-sonnet' | 'claude-3-haiku'

export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  metadata?: any
}

export interface AIStreamResponse {
  content: string
  done: boolean
  metadata?: any
}

export interface AICompletionOptions {
  model: AIModel
  messages: AIMessage[]
  temperature?: number
  maxTokens?: number
  stream?: boolean
  systemPrompt?: string
}

export class AIService {
  /**
   * Get AI completion with streaming support
   */
  static async getCompletion(options: AICompletionOptions): Promise<AsyncGenerator<AIStreamResponse> | string> {
    const { model, messages, temperature = 0.7, maxTokens = 4096, stream = false, systemPrompt } = options

    try {
      if (model.startsWith('gemini')) {
        return await this.getGeminiCompletion(options)
      } else if (model.startsWith('gpt')) {
        return await this.getOpenAICompletion(options)
      } else if (model.startsWith('claude')) {
        return await this.getAnthropicCompletion(options)
      } else {
        throw new Error(`Unsupported model: ${model}`)
      }
    } catch (error) {
      console.error('AI completion error:', error)
      throw error
    }
  }

  /**
   * Gemini completion
   */
  private static async getGeminiCompletion(options: AICompletionOptions) {
    const { model, messages, temperature, maxTokens, stream, systemPrompt } = options
    
    const geminiModel = genAI.getGenerativeModel({ 
      model: model === 'gemini-2.0-flash-exp' ? 'gemini-2.0-flash-exp' : 'gemini-pro',
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
      },
    })

    // Convert messages to Gemini format
    const history = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }))

    const lastMessage = messages[messages.length - 1]
    
    if (stream) {
      return this.streamGeminiResponse(geminiModel, history, lastMessage.content, systemPrompt)
    } else {
      const chat = geminiModel.startChat({ history })
      const result = await chat.sendMessage(lastMessage.content)
      return result.response.text()
    }
  }

  /**
   * Stream Gemini response
   */
  private static async *streamGeminiResponse(
    model: any,
    history: any[],
    prompt: string,
    systemPrompt?: string
  ): AsyncGenerator<AIStreamResponse> {
    try {
      const chat = model.startChat({ history })
      const result = await chat.sendMessageStream(prompt)
      
      for await (const chunk of result.stream) {
        const text = chunk.text()
        if (text) {
          yield {
            content: text,
            done: false,
          }
        }
      }
      
      yield {
        content: '',
        done: true,
      }
    } catch (error) {
      console.error('Gemini streaming error:', error)
      throw error
    }
  }

  /**
   * OpenAI completion
   */
  private static async getOpenAICompletion(options: AICompletionOptions) {
    const { model, messages, temperature, maxTokens, stream, systemPrompt } = options
    
    const openaiMessages = messages.map(msg => ({
      role: msg.role as 'user' | 'assistant' | 'system',
      content: msg.content,
    }))

    if (systemPrompt) {
      openaiMessages.unshift({
        role: 'system',
        content: systemPrompt,
      })
    }

    if (stream) {
      return this.streamOpenAIResponse(model, openaiMessages, temperature, maxTokens)
    } else {
      const completion = await openai.chat.completions.create({
        model: model === 'gpt-4' ? 'gpt-4' : 'gpt-4-turbo-preview',
        messages: openaiMessages,
        temperature,
        max_tokens: maxTokens,
      })
      
      return completion.choices[0]?.message?.content || ''
    }
  }

  /**
   * Stream OpenAI response
   */
  private static async *streamOpenAIResponse(
    model: string,
    messages: any[],
    temperature?: number,
    maxTokens?: number
  ): AsyncGenerator<AIStreamResponse> {
    try {
      const stream = await openai.chat.completions.create({
        model: model === 'gpt-4' ? 'gpt-4' : 'gpt-4-turbo-preview',
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      })

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || ''
        const done = chunk.choices[0]?.finish_reason !== null
        
        yield {
          content,
          done,
        }
      }
    } catch (error) {
      console.error('OpenAI streaming error:', error)
      throw error
    }
  }

  /**
   * Anthropic completion
   */
  private static async getAnthropicCompletion(options: AICompletionOptions) {
    const { model, messages, temperature, maxTokens, stream, systemPrompt } = options
    
    const anthropicMessages = messages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }))

    if (stream) {
      return this.streamAnthropicResponse(model, anthropicMessages, systemPrompt, temperature, maxTokens)
    } else {
      const completion = await anthropic.messages.create({
        model: model === 'claude-3-sonnet' ? 'claude-3-sonnet-20240229' : 'claude-3-haiku-20240307',
        max_tokens: maxTokens || 4096,
        temperature,
        system: systemPrompt,
        messages: anthropicMessages,
      })
      
      return completion.content[0]?.type === 'text' ? completion.content[0].text : ''
    }
  }

  /**
   * Stream Anthropic response
   */
  private static async *streamAnthropicResponse(
    model: string,
    messages: any[],
    systemPrompt?: string,
    temperature?: number,
    maxTokens?: number
  ): AsyncGenerator<AIStreamResponse> {
    try {
      const stream = await anthropic.messages.create({
        model: model === 'claude-3-sonnet' ? 'claude-3-sonnet-20240229' : 'claude-3-haiku-20240307',
        max_tokens: maxTokens || 4096,
        temperature,
        system: systemPrompt,
        messages,
        stream: true,
      })

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          yield {
            content: chunk.delta.text,
            done: false,
          }
        } else if (chunk.type === 'message_stop') {
          yield {
            content: '',
            done: true,
          }
        }
      }
    } catch (error) {
      console.error('Anthropic streaming error:', error)
      throw error
    }
  }

  /**
   * Generate code with AI
   */
  static async generateCode(
    prompt: string,
    language: string,
    model: AIModel = 'gemini-2.0-flash-exp'
  ): Promise<string> {
    const systemPrompt = `You are an expert programmer. Generate clean, well-documented ${language} code based on the user's request. Include comments explaining the logic. Only return the code, no additional explanation.`
    
    const messages: AIMessage[] = [
      {
        role: 'user',
        content: `Generate ${language} code for: ${prompt}`,
      },
    ]

    const result = await this.getCompletion({
      model,
      messages,
      systemPrompt,
      temperature: 0.3, // Lower temperature for more consistent code
    })

    return typeof result === 'string' ? result : ''
  }

  /**
   * Explain code with AI
   */
  static async explainCode(
    code: string,
    language: string,
    model: AIModel = 'gemini-2.0-flash-exp'
  ): Promise<string> {
    const systemPrompt = `You are an expert programmer. Explain the provided ${language} code in a clear, educational manner. Break down what each part does and explain the overall purpose.`
    
    const messages: AIMessage[] = [
      {
        role: 'user',
        content: `Explain this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
      },
    ]

    const result = await this.getCompletion({
      model,
      messages,
      systemPrompt,
      temperature: 0.5,
    })

    return typeof result === 'string' ? result : ''
  }

  /**
   * Review code with AI
   */
  static async reviewCode(
    code: string,
    language: string,
    model: AIModel = 'gemini-2.0-flash-exp'
  ): Promise<string> {
    const systemPrompt = `You are an expert code reviewer. Review the provided ${language} code for:
1. Potential bugs and issues
2. Performance improvements
3. Security vulnerabilities
4. Code style and best practices
5. Suggestions for improvement

Provide constructive feedback with specific recommendations.`
    
    const messages: AIMessage[] = [
      {
        role: 'user',
        content: `Please review this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
      },
    ]

    const result = await this.getCompletion({
      model,
      messages,
      systemPrompt,
      temperature: 0.4,
    })

    return typeof result === 'string' ? result : ''
  }

  /**
   * Optimize code with AI
   */
  static async optimizeCode(
    code: string,
    language: string,
    model: AIModel = 'gemini-2.0-flash-exp'
  ): Promise<string> {
    const systemPrompt = `You are an expert programmer specializing in code optimization. Optimize the provided ${language} code for better performance, readability, and maintainability. Return only the optimized code with comments explaining the improvements.`
    
    const messages: AIMessage[] = [
      {
        role: 'user',
        content: `Optimize this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
      },
    ]

    const result = await this.getCompletion({
      model,
      messages,
      systemPrompt,
      temperature: 0.3,
    })

    return typeof result === 'string' ? result : ''
  }

  /**
   * Generate documentation with AI
   */
  static async generateDocumentation(
    code: string,
    language: string,
    format: 'markdown' | 'jsdoc' | 'sphinx' = 'markdown',
    model: AIModel = 'gemini-2.0-flash-exp'
  ): Promise<string> {
    const systemPrompt = `You are a technical writer specializing in code documentation. Generate comprehensive ${format} documentation for the provided ${language} code. Include function descriptions, parameters, return values, and usage examples.`
    
    const messages: AIMessage[] = [
      {
        role: 'user',
        content: `Generate ${format} documentation for this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
      },
    ]

    const result = await this.getCompletion({
      model,
      messages,
      systemPrompt,
      temperature: 0.4,
    })

    return typeof result === 'string' ? result : ''
  }

  /**
   * Get available models
   */
  static getAvailableModels(): AIModel[] {
    return ['gemini-2.0-flash-exp', 'gpt-4', 'gpt-4-turbo', 'claude-3-sonnet', 'claude-3-haiku']
  }

  /**
   * Check if model is available
   */
  static isModelAvailable(model: AIModel): boolean {
    const availableModels = this.getAvailableModels()
    return availableModels.includes(model)
  }
}
