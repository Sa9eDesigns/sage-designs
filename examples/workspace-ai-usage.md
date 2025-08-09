# AI-Powered Workspace Features Usage Guide

This guide demonstrates how to use the AI SDK integration for workspace management.

## 🚀 Features Overview

### 1. **AI Workspace Analysis**
Analyze workspace structure, files, and activity patterns.

### 2. **AI Assistant Chat**
Real-time streaming chat with workspace context.

### 3. **Smart Suggestions**
Get AI-powered recommendations for workspace improvement.

### 4. **Quick Actions**
Pre-built AI actions for common workspace tasks.

## 📋 API Endpoints

### Workspace Analysis
```http
PATCH /api/workspace?id={workspaceId}&type={analysisType}
```

**Analysis Types:**
- `overview` - Complete workspace analysis
- `files` - File structure analysis
- `activity` - Recent activity patterns
- `tasks` - Task management analysis

**Example Response:**
```json
{
  "success": true,
  "data": {
    "workspaceId": "workspace_123",
    "analysisType": "overview",
    "analysis": "Your workspace shows good organization with...",
    "metadata": {
      "model": "gemini-1.5-pro",
      "timestamp": "2024-01-01T00:00:00Z",
      "tokenUsage": { "totalTokens": 1234 }
    }
  }
}
```

### AI Assistant Chat
```http
POST /api/workspace/ai
```

**Request Body:**
```json
{
  "workspaceId": "workspace_123",
  "query": "Help me organize my project files",
  "action": "organize",
  "streaming": true
}
```

**Streaming Response:**
Returns a streaming response with real-time AI assistance.

### AI Suggestions
```http
GET /api/workspace/ai?workspaceId={id}&type={suggestionType}
```

**Suggestion Types:**
- `general` - General improvements
- `organization` - File organization
- `productivity` - Productivity enhancements
- `collaboration` - Team collaboration

## 🎯 React Hook Usage

### Basic Setup
```tsx
import { useWorkspaceAI } from '@/hooks/use-workspace-ai'

function WorkspaceComponent({ workspaceId }: { workspaceId: string }) {
  const {
    analyzeWorkspace,
    getSuggestions,
    askWorkspaceAI,
    messages,
    isLoading,
  } = useWorkspaceAI({
    workspaceId,
    onError: (error) => console.error('AI Error:', error),
    onSuccess: (data) => console.log('AI Success:', data),
  })

  return (
    <div>
      <button onClick={() => analyzeWorkspace('overview')}>
        Analyze Workspace
      </button>
      <button onClick={() => getSuggestions('productivity')}>
        Get Suggestions
      </button>
    </div>
  )
}
```

### Streaming Chat
```tsx
function AIChat({ workspaceId }: { workspaceId: string }) {
  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isChatLoading,
  } = useWorkspaceAI({ workspaceId })

  return (
    <div>
      <div className="messages">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.role}`}>
            {message.content}
          </div>
        ))}
      </div>
      
      <form onSubmit={handleSubmit}>
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask about your workspace..."
          disabled={isChatLoading}
        />
        <button type="submit" disabled={isChatLoading}>
          Send
        </button>
      </form>
    </div>
  )
}
```

### Quick Actions
```tsx
function QuickActions({ workspaceId }: { workspaceId: string }) {
  const {
    organizeWorkspace,
    generateContent,
    analyzeContent,
    isLoading,
  } = useWorkspaceAI({ workspaceId })

  return (
    <div className="quick-actions">
      <button 
        onClick={() => organizeWorkspace()}
        disabled={isLoading}
      >
        Organize Workspace
      </button>
      
      <button 
        onClick={() => generateContent('Create a README file')}
        disabled={isLoading}
      >
        Generate Content
      </button>
      
      <button 
        onClick={() => analyzeContent()}
        disabled={isLoading}
      >
        Analyze Content
      </button>
    </div>
  )
}
```

## 🎨 Complete Component Usage

```tsx
import { WorkspaceAIAssistant } from '@/components/workspace/ai-assistant'

function WorkspacePage({ workspace }: { workspace: any }) {
  return (
    <div className="workspace-page">
      <h1>{workspace.name}</h1>
      
      {/* AI Assistant Component */}
      <WorkspaceAIAssistant
        workspaceId={workspace.id}
        workspaceName={workspace.name}
      />
    </div>
  )
}
```

## 🔧 Configuration

### Environment Variables
```env
# AI Provider Keys
GOOGLE_GENERATIVE_AI_API_KEY=your_google_ai_key
MISTRAL_API_KEY=your_mistral_key
ANTHROPIC_API_KEY=your_anthropic_key

# Database
DATABASE_URL=your_database_url
```

### Model Selection
The system automatically selects the best model for each task:

- **Chat**: `gemini-2.0-flash-exp` (fast, conversational)
- **Analysis**: `gemini-1.5-pro` (detailed analysis)
- **Code**: `codestral-latest` (code-specific)
- **Reasoning**: `mistral-large-latest` (complex reasoning)

## 🎯 Best Practices

### 1. **Error Handling**
Always provide error handlers for AI operations:

```tsx
const { analyzeWorkspace } = useWorkspaceAI({
  workspaceId,
  onError: (error) => {
    toast.error(`AI Error: ${error.message}`)
    // Log error for debugging
    console.error('Workspace AI Error:', error)
  },
})
```

### 2. **Loading States**
Use loading states to provide user feedback:

```tsx
const { isLoading, isAnalyzing, isChatLoading } = useWorkspaceAI({ workspaceId })

return (
  <button disabled={isLoading}>
    {isLoading ? 'Processing...' : 'Analyze Workspace'}
  </button>
)
```

### 3. **Streaming Responses**
For better UX, use streaming for real-time responses:

```tsx
// Enable streaming for chat
const result = await askWorkspaceAI(query, 'organize', true)

// Use non-streaming for simple operations
const analysis = await analyzeWorkspace('overview')
```

### 4. **Context Awareness**
Provide specific context for better AI responses:

```tsx
// Good: Specific query with context
await askWorkspaceAI(
  'Help me organize my React components in the src folder',
  'organize'
)

// Better: Include current state
await askWorkspaceAI(
  'I have 50+ React components scattered across different folders. Help me create a better structure.',
  'organize'
)
```

## 🚀 Advanced Usage

### Custom Tool Selection
```tsx
// The system automatically selects tools based on the action
await askWorkspaceAI(query, 'generate') // Uses code generation tools
await askWorkspaceAI(query, 'organize') // Uses file system tools
await askWorkspaceAI(query, 'analyze')  // Uses analysis tools
```

### Batch Operations
```tsx
// Analyze multiple aspects
const overview = await analyzeWorkspace('overview')
const suggestions = await getSuggestions('productivity')
const fileAnalysis = await analyzeWorkspace('files')
```

This AI-powered workspace system provides comprehensive assistance for managing and improving your development workspace!
