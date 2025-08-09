'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Plus,
  MoreHorizontal,
  ArrowLeft,
  Calendar,
  Crown,
  Shield,
  User,
  Brain,
  Code,
  Terminal,
  Globe,
  Search,
  Star,
  Share,
  Activity,
  FolderTree
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface WorkspaceData {
  id: string
  name: string
  description: string
  slug: string
  role: 'OWNER' | 'ADMIN' | 'MEMBER'
  memberCount: number
  createdAt: string
  lastActivity: string
  chatCount: number
  fileCount: number
}

export default function WorkspacesPage() {
  const { data: session } = useSession()
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const [newWorkspace, setNewWorkspace] = useState({
    name: '',
    description: '',
    slug: '',
  })

  // Mock workspace data with enhanced information
  const [workspaces] = useState<WorkspaceData[]>([
    {
      id: '1',
      name: 'Sage Designs',
      description: 'Main design system and component library workspace',
      slug: 'sage-designs',
      role: 'OWNER',
      memberCount: 1,
      createdAt: '2024-01-15',
      lastActivity: '2 hours ago',
      chatCount: 25,
      fileCount: 156,
    },
    {
      id: '2',
      name: 'AI Research Project',
      description: 'Collaborative workspace for AI and machine learning research',
      slug: 'ai-research',
      role: 'ADMIN',
      memberCount: 8,
      createdAt: '2024-02-01',
      lastActivity: '1 day ago',
      chatCount: 42,
      fileCount: 289,
    },
    {
      id: '3',
      name: 'Client Portal',
      description: 'Customer-facing portal and dashboard development',
      slug: 'client-portal',
      role: 'MEMBER',
      memberCount: 5,
      createdAt: '2024-02-10',
      lastActivity: '3 days ago',
      chatCount: 18,
      fileCount: 94,
    },
    {
      id: '4',
      name: 'Mobile App',
      description: 'React Native mobile application development',
      slug: 'mobile-app',
      role: 'ADMIN',
      memberCount: 3,
      createdAt: '2024-02-15',
      lastActivity: '5 hours ago',
      chatCount: 12,
      fileCount: 67,
    },
  ])

  const filteredWorkspaces = workspaces.filter(workspace =>
    workspace.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workspace.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreateWorkspace = async () => {
    setIsLoading(true)
    try {
      // TODO: Implement workspace creation API
      console.log('Creating workspace:', newWorkspace)
      await new Promise(resolve => setTimeout(resolve, 1000))

      setIsCreateDialogOpen(false)
      setNewWorkspace({ name: '', description: '', slug: '' })
    } catch (error) {
      console.error('Failed to create workspace:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="border-b border-gray-800">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-bold">S</span>
                </div>
                <span className="font-semibold text-xl">sage</span>
              </div>

              <nav className="flex items-center gap-6">
                <Link href="/workspace" className="text-gray-300 hover:text-white transition-colors">
                  Workspace
                </Link>
                <span className="text-white font-medium">Workspaces</span>
                <Link href="/settings" className="text-gray-300 hover:text-white transition-colors">
                  Settings
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" className="text-gray-300 hover:text-white">
                <User className="h-4 w-4 mr-2" />
                {session?.user?.name || 'User'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Your Workspaces
            </h1>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Manage your AI-powered development environments and collaborate with your team
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Workspace
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white">
                  <DialogHeader>
                    <DialogTitle>Create New Workspace</DialogTitle>
                    <DialogDescription className="text-gray-400">
                      Create a new AI-powered workspace to organize your projects and collaborate with your team.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="workspace-name" className="text-gray-300">Workspace Name</Label>
                      <Input
                        id="workspace-name"
                        placeholder="My Awesome Workspace"
                        value={newWorkspace.name}
                        onChange={(e) => setNewWorkspace(prev => ({
                          ...prev,
                          name: e.target.value,
                          slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
                        }))}
                        className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="workspace-slug" className="text-gray-300">Workspace Slug</Label>
                      <Input
                        id="workspace-slug"
                        placeholder="my-awesome-workspace"
                        value={newWorkspace.slug}
                        onChange={(e) => setNewWorkspace(prev => ({ ...prev, slug: e.target.value }))}
                        className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="workspace-description" className="text-gray-300">Description (Optional)</Label>
                      <Textarea
                        id="workspace-description"
                        placeholder="Describe your workspace..."
                        value={newWorkspace.description}
                        onChange={(e) => setNewWorkspace(prev => ({ ...prev, description: e.target.value }))}
                        className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="border-gray-600 text-gray-300">
                      Cancel
                    </Button>
                    <Button onClick={handleCreateWorkspace} disabled={isLoading || !newWorkspace.name} className="bg-blue-600 hover:bg-blue-700">
                      {isLoading ? 'Creating...' : 'Create Workspace'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button variant="outline" size="lg" asChild className="border-gray-600 text-gray-300">
                <Link href="/workspace">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Workspace
                </Link>
              </Button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="max-w-md mx-auto mb-12">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search workspaces..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-900 border-gray-700 text-white placeholder-gray-400"
              />
            </div>
          </div>

          {/* Workspaces Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredWorkspaces.map((workspace) => (
              <WorkspaceCard key={workspace.id} workspace={workspace} />
          ))}
          </div>

          {/* Empty State */}
          {filteredWorkspaces.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Brain className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                {searchQuery ? 'No workspaces found' : 'No workspaces yet'}
              </h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                {searchQuery
                  ? 'Try adjusting your search terms or create a new workspace.'
                  : 'Create your first AI-powered workspace to get started with intelligent development assistance.'
                }
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Workspace
                </Button>
              )}
            </div>
          )}

          {/* Stats Section */}
          {filteredWorkspaces.length > 0 && (
            <div className="mt-16 text-center">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
                <div>
                  <div className="text-3xl font-bold text-white">{workspaces.length}</div>
                  <div className="text-gray-400">Total Workspaces</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">
                    {workspaces.reduce((sum, w) => sum + w.memberCount, 0)}
                  </div>
                  <div className="text-gray-400">Team Members</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">
                    {workspaces.reduce((sum, w) => sum + w.chatCount, 0)}
                  </div>
                  <div className="text-gray-400">AI Conversations</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">
                    {workspaces.reduce((sum, w) => sum + w.fileCount, 0)}
                  </div>
                  <div className="text-gray-400">Files Managed</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Component definitions
function WorkspaceCard({ workspace }: { workspace: WorkspaceData }) {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
        return <Crown className="h-4 w-4 text-yellow-400" />
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-blue-400" />
      default:
        return <User className="h-4 w-4 text-gray-400" />
    }
  }

  const getRoleBadge = (role: string) => {
    const variants = {
      OWNER: 'bg-yellow-600',
      ADMIN: 'bg-blue-600',
      MEMBER: 'bg-gray-600',
    } as const

    return (
      <Badge className={cn("text-white text-xs", variants[role as keyof typeof variants] || 'bg-gray-600')}>
        {role}
      </Badge>
    )
  }

  const getWorkspaceIcon = (name: string) => {
    if (name.toLowerCase().includes('design')) return Code
    if (name.toLowerCase().includes('ai') || name.toLowerCase().includes('research')) return Brain
    if (name.toLowerCase().includes('mobile')) return Terminal
    if (name.toLowerCase().includes('client') || name.toLowerCase().includes('portal')) return Globe
    return FolderTree
  }

  const Icon = getWorkspaceIcon(workspace.name)

  return (
    <div className="group bg-gray-900 border border-gray-700 rounded-xl p-6 hover:border-gray-600 hover:bg-gray-800 transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white text-lg">{workspace.name}</h3>
            <p className="text-gray-400 text-sm line-clamp-2">{workspace.description}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {/* Role and Stats */}
      <div className="flex items-center gap-2 mb-4">
        {getRoleIcon(workspace.role)}
        {getRoleBadge(workspace.role)}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-xl font-bold text-white">{workspace.memberCount}</div>
          <div className="text-xs text-gray-400">Members</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-white">{workspace.chatCount}</div>
          <div className="text-xs text-gray-400">Chats</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-bold text-white">{workspace.fileCount}</div>
          <div className="text-xs text-gray-400">Files</div>
        </div>
      </div>

      {/* Activity */}
      <div className="space-y-2 mb-6 text-sm text-gray-400">
        <div className="flex items-center gap-2">
          <Calendar className="h-3 w-3" />
          <span>Created {new Date(workspace.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="h-3 w-3" />
          <span>Last activity {workspace.lastActivity}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button asChild className="flex-1 bg-blue-600 hover:bg-blue-700">
          <Link href={`/workspace?id=${workspace.id}`}>
            <Brain className="h-4 w-4 mr-2" />
            Open Workspace
          </Link>
        </Button>
        <Button variant="outline" size="sm" className="border-gray-600 text-gray-300">
          <Star className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" className="border-gray-600 text-gray-300">
          <Share className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
