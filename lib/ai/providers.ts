import { google } from '@ai-sdk/google'
import { mistral } from '@ai-sdk/mistral'

// AI Provider Configuration
export const aiProviders = {
  google: {
    client: google,
    models: {
      'gemini-2.0-flash-exp': google('gemini-2.0-flash-exp'),
      'gemini-1.5-pro': google('gemini-1.5-pro'),
      'gemini-1.5-flash': google('gemini-1.5-flash'),
    },
  },
  mistral: {
    client: mistral,
    models: {
      'mistral-large-latest': mistral('mistral-large-latest'),
      'mistral-medium-latest': mistral('mistral-medium-latest'),
      'mistral-small-latest': mistral('mistral-small-latest'),
      'codestral-latest': mistral('codestral-latest'),
    },
  },
} as const

// Default model selection based on task type
export const getModelForTask = (taskType: 'chat' | 'code' | 'analysis' | 'reasoning' | 'workspace-assistance' | 'suggestions') => {
  switch (taskType) {
    case 'chat':
      return aiProviders.google.models['gemini-2.0-flash-exp']
    case 'code':
      return aiProviders.mistral.models['codestral-latest']
    case 'analysis':
      return aiProviders.google.models['gemini-1.5-pro']
    case 'reasoning':
      return aiProviders.mistral.models['mistral-large-latest']
    case 'workspace-assistance':
      return aiProviders.google.models['gemini-2.0-flash-exp']
    case 'suggestions':
      return aiProviders.google.models['gemini-1.5-pro']
    default:
      return aiProviders.google.models['gemini-2.0-flash-exp']
  }
}

// Model capabilities
export const modelCapabilities = {
  'gemini-2.0-flash-exp': {
    multimodal: true,
    codeGeneration: true,
    reasoning: true,
    maxTokens: 1048576,
    contextWindow: 2097152,
  },
  'gemini-1.5-pro': {
    multimodal: true,
    codeGeneration: true,
    reasoning: true,
    maxTokens: 8192,
    contextWindow: 2097152,
  },
  'gemini-1.5-flash': {
    multimodal: true,
    codeGeneration: true,
    reasoning: false,
    maxTokens: 8192,
    contextWindow: 1048576,
  },
  'mistral-large-latest': {
    multimodal: false,
    codeGeneration: true,
    reasoning: true,
    maxTokens: 8192,
    contextWindow: 128000,
  },
  'codestral-latest': {
    multimodal: false,
    codeGeneration: true,
    reasoning: false,
    maxTokens: 8192,
    contextWindow: 32000,
  },
} as const
