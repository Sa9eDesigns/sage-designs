'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { 
  Play, 
  Square, 
  ExternalLink, 
  RefreshCw, 
  Settings,
  Monitor,
  Code,
  Globe,
  Terminal,
  Zap
} from 'lucide-react'
import { toast } from 'sonner'

interface DevServer {
  id: string
  name: string
  projectPath: string
  port: number
  status: 'running' | 'stopped' | 'starting' | 'error'
  url: string
  pid?: number
  startTime?: Date
  framework: 'vite' | 'next' | 'create-react-app'
  logs: string[]
}

interface DevServerManagerProps {
  workspaceId: string
  className?: string
}

export function DevServerManager({ workspaceId, className }: DevServerManagerProps) {
  const [servers, setServers] = useState<DevServer[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedServer, setSelectedServer] = useState<string | null>(null)
  const [newServerConfig, setNewServerConfig] = useState({
    name: '',
    projectPath: '',
    port: 5173,
    framework: 'vite' as const,
  })

  useEffect(() => {
    loadDevServers()
  }, [workspaceId])

  const loadDevServers = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/workspace/dev-servers?workspaceId=${workspaceId}`)
      if (response.ok) {
        const data = await response.json()
        setServers(data.servers || [])
      }
    } catch (error) {
      console.error('Failed to load dev servers:', error)
      toast.error('Failed to load development servers')
    } finally {
      setLoading(false)
    }
  }

  const startServer = async (serverId: string) => {
    try {
      const server = servers.find(s => s.id === serverId)
      if (!server) return

      setServers(prev => prev.map(s => 
        s.id === serverId ? { ...s, status: 'starting' } : s
      ))

      const response = await fetch('/api/workspace/dev-servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          action: 'start',
          serverId,
          config: {
            projectPath: server.projectPath,
            port: server.port,
            framework: server.framework,
          }
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setServers(prev => prev.map(s => 
          s.id === serverId 
            ? { 
                ...s, 
                status: 'running', 
                pid: result.pid,
                startTime: new Date(),
                url: result.url 
              } 
            : s
        ))
        toast.success(`Development server started: ${server.name}`)
      } else {
        setServers(prev => prev.map(s => 
          s.id === serverId ? { ...s, status: 'error' } : s
        ))
        toast.error(`Failed to start server: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to start server:', error)
      toast.error('Failed to start development server')
    }
  }

  const stopServer = async (serverId: string) => {
    try {
      const server = servers.find(s => s.id === serverId)
      if (!server) return

      const response = await fetch('/api/workspace/dev-servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          action: 'stop',
          serverId,
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setServers(prev => prev.map(s => 
          s.id === serverId 
            ? { ...s, status: 'stopped', pid: undefined, startTime: undefined } 
            : s
        ))
        toast.success(`Development server stopped: ${server.name}`)
      } else {
        toast.error(`Failed to stop server: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to stop server:', error)
      toast.error('Failed to stop development server')
    }
  }

  const createNewServer = async () => {
    try {
      if (!newServerConfig.name || !newServerConfig.projectPath) {
        toast.error('Please fill in all required fields')
        return
      }

      const response = await fetch('/api/workspace/dev-servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          action: 'create',
          config: newServerConfig,
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setServers(prev => [...prev, result.server])
        setNewServerConfig({
          name: '',
          projectPath: '',
          port: 5173,
          framework: 'vite',
        })
        toast.success(`Created development server: ${newServerConfig.name}`)
      } else {
        toast.error(`Failed to create server: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to create server:', error)
      toast.error('Failed to create development server')
    }
  }

  const getStatusColor = (status: DevServer['status']) => {
    switch (status) {
      case 'running': return 'bg-green-500'
      case 'starting': return 'bg-yellow-500'
      case 'stopped': return 'bg-gray-500'
      case 'error': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getFrameworkIcon = (framework: string) => {
    switch (framework) {
      case 'vite': return <Zap className="h-4 w-4" />
      case 'next': return <Code className="h-4 w-4" />
      default: return <Globe className="h-4 w-4" />
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Development Servers</h3>
          <p className="text-sm text-muted-foreground">
            Manage React Vite development servers for your projects
          </p>
        </div>
        <Button onClick={loadDevServers} variant="outline" size="sm" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Server List */}
      <div className="grid gap-4">
        {servers.map((server) => (
          <Card key={server.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getFrameworkIcon(server.framework)}
                  <div>
                    <CardTitle className="text-base">{server.name}</CardTitle>
                    <CardDescription className="text-xs">
                      {server.projectPath} • Port {server.port}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    <div className={`w-2 h-2 rounded-full mr-1 ${getStatusColor(server.status)}`} />
                    {server.status}
                  </Badge>
                  {server.status === 'running' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(server.url, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center gap-2">
                {server.status === 'running' ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => stopServer(server.id)}
                  >
                    <Square className="h-4 w-4 mr-2" />
                    Stop
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => startServer(server.id)}
                    disabled={server.status === 'starting'}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {server.status === 'starting' ? 'Starting...' : 'Start'}
                  </Button>
                )}
                
                {server.status === 'running' && (
                  <div className="text-xs text-muted-foreground ml-auto">
                    Running for {server.startTime ? 
                      Math.floor((Date.now() - server.startTime.getTime()) / 60000) : 0}m
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create New Server */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create New Development Server</CardTitle>
          <CardDescription>
            Set up a new React Vite development server for your project
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="server-name">Server Name</Label>
              <Input
                id="server-name"
                placeholder="My React App"
                value={newServerConfig.name}
                onChange={(e) => setNewServerConfig(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="project-path">Project Path</Label>
              <Input
                id="project-path"
                placeholder="./my-react-app"
                value={newServerConfig.projectPath}
                onChange={(e) => setNewServerConfig(prev => ({ ...prev, projectPath: e.target.value }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                value={newServerConfig.port}
                onChange={(e) => setNewServerConfig(prev => ({ ...prev, port: parseInt(e.target.value) }))}
              />
            </div>
            <div>
              <Label htmlFor="framework">Framework</Label>
              <select
                id="framework"
                className="w-full px-3 py-2 border border-input bg-background rounded-md"
                value={newServerConfig.framework}
                onChange={(e) => setNewServerConfig(prev => ({ ...prev, framework: e.target.value as any }))}
              >
                <option value="vite">Vite</option>
                <option value="next">Next.js</option>
                <option value="create-react-app">Create React App</option>
              </select>
            </div>
          </div>
          <Button onClick={createNewServer} className="w-full">
            <Play className="h-4 w-4 mr-2" />
            Create Development Server
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
