# SAGE Designs

A production-ready AI-powered workspace assistant and design platform built with sophisticated agentic behaviors using the Vercel AI SDK, Next.js 14+, and modern web technologies.

## Features

### 🤖 **Agentic AI Capabilities**
- **Multi-step reasoning and planning** using `stopWhen` and step management
- **Dynamic tool selection** based on context and user queries
- **Tool orchestration** for complex workflows
- **Agent-like behaviors** with sophisticated decision-making
- **State management** across multiple AI interactions

### 🛠️ **Tool Integration**
- **Task Management** - Create, update, and manage tasks with full CRUD operations
- **Code Generation** - AI-powered code generation with syntax highlighting
- **File System Operations** - Read, write, and manage files within workspace bounds
- **Terminal Integration** - Execute commands with security controls
- **Knowledge Base** - Document upload, indexing, and RAG-based retrieval
- **Workspace Analysis** - Code quality, dependency, and security analysis

### 🎨 **Modern UI/UX**
- **Multi-modal interface** with streaming responses and generative UI
- **Real-time collaboration** with live updates
- **Responsive design** optimized for desktop and mobile
- **Dark/light theme** support with system preference detection
- **Workspace management** with file tree navigation

### 🔐 **Security & Authentication**
- **NextAuth.js integration** with Google and GitHub providers
- **Role-based permissions** for workspace access
- **Secure tool execution** with user permission validation
- **Data isolation** per user and workspace

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **AI SDK**: Vercel AI SDK with Google Gemini and Mistral AI
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **State Management**: Zustand
- **UI Components**: Radix UI with Tailwind CSS
- **Code Editor**: CodeMirror
- **Styling**: Tailwind CSS with CSS Variables

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Google AI API key
- Mistral AI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sage-designs
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Fill in your environment variables:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/sage_designs"

   # NextAuth.js
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"

   # AI Providers
   GOOGLE_GENERATIVE_AI_API_KEY="your-google-ai-api-key"
   MISTRAL_API_KEY="your-mistral-api-key"

   # OAuth Providers
   GOOGLE_CLIENT_ID="your-google-oauth-client-id"
   GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
   GITHUB_CLIENT_ID="your-github-oauth-client-id"
   GITHUB_CLIENT_SECRET="your-github-oauth-client-secret"
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)
