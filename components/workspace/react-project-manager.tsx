'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Plus,
  Folder,
  Code,
  Play,
  Square,
  ExternalLink,
  Settings,
  Package,
  TestTube,
  Eye,
  Zap,
  Atom
} from 'lucide-react'
import { toast } from 'sonner'
import { useWorkspaceAI } from '@/hooks/use-workspace-ai'
import { DevServerManager } from './dev-server-manager'

interface ReactProject {
  id: string
  name: string
  path: string
  template: string
  packageManager: string
  status: 'created' | 'installing' | 'ready' | 'error'
  devServer?: {
    running: boolean
    port: number
    url: string
  }
  lastModified: Date
}

interface ReactProjectManagerProps {
  workspaceId: string
  className?: string
}

export function ReactProjectManager({ workspaceId, className }: ReactProjectManagerProps) {
  const [projects, setProjects] = useState<ReactProject[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('projects')
  const [newProjectConfig, setNewProjectConfig] = useState({
    name: '',
    description: '',
    template: 'react-ts',
    packageManager: 'pnpm',
    features: [] as string[],
  })

  const { askWorkspaceAI, isLoading: aiLoading } = useWorkspaceAI({ workspaceId })

  useEffect(() => {
    loadProjects()
  }, [workspaceId])

  const loadProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/workspace/react-projects?workspaceId=${workspaceId}`)
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects || [])
      }
    } catch (error) {
      console.error('Failed to load React projects:', error)
      toast.error('Failed to load React projects')
    } finally {
      setLoading(false)
    }
  }

  const createProject = async () => {
    if (!newProjectConfig.name) {
      toast.error('Project name is required')
      return
    }

    try {
      setLoading(true)
      
      // Use AI to create the project
      const aiQuery = `Create a new React Vite project with the following specifications:
- Name: ${newProjectConfig.name}
- Description: ${newProjectConfig.description}
- Template: ${newProjectConfig.template}
- Package Manager: ${newProjectConfig.packageManager}
- Features: ${newProjectConfig.features.join(', ')}

Please create the project structure, install dependencies, and set up modern tooling including TypeScript, ESLint, Prettier, Tailwind CSS, and Vitest for testing.`

      await askWorkspaceAI(aiQuery, 'generate')
      
      // Reset form
      setNewProjectConfig({
        name: '',
        description: '',
        template: 'react-ts',
        packageManager: 'pnpm',
        features: [],
      })

      // Reload projects
      setTimeout(() => {
        loadProjects()
      }, 2000)

      toast.success('React project creation initiated')
    } catch (error) {
      console.error('Failed to create project:', error)
      toast.error('Failed to create React project')
    } finally {
      setLoading(false)
    }
  }

  const generateComponent = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    if (!project) return

    const componentName = prompt('Enter component name (PascalCase):')
    if (!componentName) return

    const aiQuery = `Generate a modern React component named "${componentName}" for the project "${project.name}". 

Please create:
1. A functional component with TypeScript
2. Proper prop types and interfaces
3. Modern React patterns (hooks, memo if needed)
4. Tailwind CSS styling
5. A test file using Vitest and React Testing Library
6. Proper file structure in the components directory

The component should follow React 19 best practices and include accessibility features.`

    try {
      await askWorkspaceAI(aiQuery, 'generate')
      toast.success(`Generating component: ${componentName}`)
    } catch (error) {
      console.error('Failed to generate component:', error)
      toast.error('Failed to generate component')
    }
  }

  const runTests = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    if (!project) return

    const aiQuery = `Run tests for the React project "${project.name}" located at "${project.path}". 

Please:
1. Execute the test command using ${project.packageManager}
2. Show the test results
3. If there are any failures, provide suggestions for fixes
4. Generate a test coverage report if possible`

    try {
      await askWorkspaceAI(aiQuery, 'analyze')
      toast.success('Running tests...')
    } catch (error) {
      console.error('Failed to run tests:', error)
      toast.error('Failed to run tests')
    }
  }

  const buildProject = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    if (!project) return

    const aiQuery = `Build the React project "${project.name}" for production. 

Please:
1. Run the build command using ${project.packageManager}
2. Analyze the build output and bundle size
3. Check for any build warnings or errors
4. Provide optimization suggestions if needed
5. Show the build statistics`

    try {
      await askWorkspaceAI(aiQuery, 'analyze')
      toast.success('Building project...')
    } catch (error) {
      console.error('Failed to build project:', error)
      toast.error('Failed to build project')
    }
  }

  const getTemplateIcon = (template: string) => {
    if (template.includes('react')) return <Atom className="h-4 w-4" />
    return <Code className="h-4 w-4" />
  }

  const getStatusColor = (status: ReactProject['status']) => {
    switch (status) {
      case 'ready': return 'bg-green-500'
      case 'installing': return 'bg-yellow-500'
      case 'created': return 'bg-blue-500'
      case 'error': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">React Project Manager</h2>
          <p className="text-muted-foreground">
            Create and manage React Vite applications with AI assistance
          </p>
        </div>
        <Button onClick={loadProjects} variant="outline" disabled={loading}>
          <Atom className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="create">Create New</TabsTrigger>
          <TabsTrigger value="servers">Dev Servers</TabsTrigger>
        </TabsList>

        <TabsContent value="projects" className="space-y-4">
          {projects.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Atom className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No React Projects</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Create your first React Vite project to get started
                </p>
                <Button onClick={() => setActiveTab('create')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {projects.map((project) => (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getTemplateIcon(project.template)}
                        <div>
                          <CardTitle className="text-lg">{project.name}</CardTitle>
                          <CardDescription>
                            {project.path} • {project.template} • {project.packageManager}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          <div className={`w-2 h-2 rounded-full mr-1 ${getStatusColor(project.status)}`} />
                          {project.status}
                        </Badge>
                        {project.devServer?.running && (
                          <Badge variant="secondary">
                            <Zap className="h-3 w-3 mr-1" />
                            Running
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => generateComponent(project.id)}
                        disabled={aiLoading}
                      >
                        <Code className="h-4 w-4 mr-2" />
                        Generate Component
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => runTests(project.id)}
                        disabled={aiLoading}
                      >
                        <TestTube className="h-4 w-4 mr-2" />
                        Run Tests
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => buildProject(project.id)}
                        disabled={aiLoading}
                      >
                        <Package className="h-4 w-4 mr-2" />
                        Build
                      </Button>
                      {project.devServer?.running && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(project.devServer?.url, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Open
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New React Project</CardTitle>
              <CardDescription>
                Set up a new React Vite project with modern tooling and AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="project-name">Project Name</Label>
                  <Input
                    id="project-name"
                    placeholder="my-react-app"
                    value={newProjectConfig.name}
                    onChange={(e) => setNewProjectConfig(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="template">Template</Label>
                  <select
                    id="template"
                    className="w-full px-3 py-2 border border-input bg-background rounded-md"
                    value={newProjectConfig.template}
                    onChange={(e) => setNewProjectConfig(prev => ({ ...prev, template: e.target.value }))}
                  >
                    <option value="react-ts">React + TypeScript</option>
                    <option value="react">React + JavaScript</option>
                    <option value="react-swc-ts">React + SWC + TypeScript</option>
                    <option value="react-swc">React + SWC + JavaScript</option>
                  </select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your project..."
                  value={newProjectConfig.description}
                  onChange={(e) => setNewProjectConfig(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="package-manager">Package Manager</Label>
                <select
                  id="package-manager"
                  className="w-full px-3 py-2 border border-input bg-background rounded-md"
                  value={newProjectConfig.packageManager}
                  onChange={(e) => setNewProjectConfig(prev => ({ ...prev, packageManager: e.target.value }))}
                >
                  <option value="pnpm">pnpm (Recommended)</option>
                  <option value="npm">npm</option>
                  <option value="yarn">yarn</option>
                </select>
              </div>

              <Button 
                onClick={createProject} 
                className="w-full" 
                disabled={loading || aiLoading || !newProjectConfig.name}
              >
                <Plus className="h-4 w-4 mr-2" />
                {loading || aiLoading ? 'Creating Project...' : 'Create React Project'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="servers">
          <DevServerManager workspaceId={workspaceId} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
