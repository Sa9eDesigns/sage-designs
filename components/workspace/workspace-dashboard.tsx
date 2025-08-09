'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { useChatStore } from '@/lib/stores/chat-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Activity, 
  FileText, 
  MessageSquare, 
  CheckSquare, 
  Users, 
  Clock,
  TrendingUp,
  Calendar,
  Zap,
  Brain,
  Code,
  Terminal,
  Globe,
  Plus,
  ArrowRight
} from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  totalFiles: number
  totalChats: number
  totalTasks: number
  completedTasks: number
  activeMembers: number
  recentActivity: ActivityItem[]
}

interface ActivityItem {
  id: string
  type: 'file' | 'chat' | 'task' | 'member'
  title: string
  description: string
  timestamp: string
  user: {
    name: string
    image?: string
  }
}

export function WorkspaceDashboard() {
  const { data: session } = useSession()
  const { currentWorkspace } = useWorkspaceStore()
  const { chats, agentStatus } = useChatStore()
  
  const [stats, setStats] = useState<DashboardStats>({
    totalFiles: 0,
    totalChats: 0,
    totalTasks: 0,
    completedTasks: 0,
    activeMembers: 0,
    recentActivity: [],
  })

  // Mock data for demonstration
  useEffect(() => {
    setStats({
      totalFiles: 42,
      totalChats: chats.length || 8,
      totalTasks: 15,
      completedTasks: 9,
      activeMembers: 3,
      recentActivity: [
        {
          id: '1',
          type: 'file',
          title: 'Updated components/ui/button.tsx',
          description: 'Added new variant for destructive actions',
          timestamp: '2 minutes ago',
          user: { name: session?.user?.name || 'You', image: session?.user?.image },
        },
        {
          id: '2',
          type: 'chat',
          title: 'AI Assistant helped with React optimization',
          description: 'Generated performance improvements for component rendering',
          timestamp: '15 minutes ago',
          user: { name: 'AI Assistant' },
        },
        {
          id: '3',
          type: 'task',
          title: 'Completed: Implement user authentication',
          description: 'Added OAuth integration with Google and GitHub',
          timestamp: '1 hour ago',
          user: { name: session?.user?.name || 'You', image: session?.user?.image },
        },
        {
          id: '4',
          type: 'member',
          title: 'Sarah joined the workspace',
          description: 'New team member added to the project',
          timestamp: '3 hours ago',
          user: { name: 'Sarah Johnson', image: '/avatars/sarah.jpg' },
        },
      ],
    })
  }, [chats.length, session])

  const taskCompletionRate = stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'file':
        return <FileText className="h-4 w-4" />
      case 'chat':
        return <MessageSquare className="h-4 w-4" />
      case 'task':
        return <CheckSquare className="h-4 w-4" />
      case 'member':
        return <Users className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'file':
        return 'text-blue-500'
      case 'chat':
        return 'text-green-500'
      case 'task':
        return 'text-purple-500'
      case 'member':
        return 'text-orange-500'
      default:
        return 'text-gray-500'
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {session?.user?.name?.split(' ')[0] || 'Developer'}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening in {currentWorkspace?.name || 'your workspace'} today.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {agentStatus !== 'idle' && (
            <Badge variant="secondary" className="animate-pulse">
              <Brain className="h-3 w-3 mr-1" />
              AI {agentStatus}
            </Badge>
          )}
          <Button asChild>
            <Link href="/workspace">
              <Plus className="h-4 w-4 mr-2" />
              New Chat
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalFiles}</div>
            <p className="text-xs text-muted-foreground">
              +3 from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalChats}</div>
            <p className="text-xs text-muted-foreground">
              +2 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedTasks}/{stats.totalTasks}</div>
            <div className="mt-2">
              <Progress value={taskCompletionRate} className="h-2" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round(taskCompletionRate)}% complete
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeMembers}</div>
            <p className="text-xs text-muted-foreground">
              2 online now
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Jump into your most common workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2" asChild>
              <Link href="/workspace?panel=files">
                <Code className="h-6 w-6" />
                <span className="text-sm">Browse Files</span>
              </Link>
            </Button>
            
            <Button variant="outline" className="h-20 flex-col gap-2" asChild>
              <Link href="/workspace?panel=terminal">
                <Terminal className="h-6 w-6" />
                <span className="text-sm">Open Terminal</span>
              </Link>
            </Button>
            
            <Button variant="outline" className="h-20 flex-col gap-2" asChild>
              <Link href="/workspace?panel=tasks">
                <CheckSquare className="h-6 w-6" />
                <span className="text-sm">Manage Tasks</span>
              </Link>
            </Button>
            
            <Button variant="outline" className="h-20 flex-col gap-2" asChild>
              <Link href="/workspace?panel=web">
                <Globe className="h-6 w-6" />
                <span className="text-sm">Web Search</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest updates in your workspace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`p-2 rounded-full bg-muted ${getActivityColor(activity.type)}`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Avatar className="h-4 w-4">
                        <AvatarImage src={activity.user.image} />
                        <AvatarFallback className="text-xs">
                          {activity.user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">
                        {activity.user.name} • {activity.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <Button variant="ghost" className="w-full mt-4" asChild>
              <Link href="/workspace?panel=activity">
                View all activity
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* AI Assistant Status */}
        <Card>
          <CardHeader>
            <CardTitle>AI Assistant</CardTitle>
            <CardDescription>
              Your intelligent coding companion
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-primary/10">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Status: {agentStatus === 'idle' ? 'Ready' : agentStatus}</p>
                  <p className="text-sm text-muted-foreground">
                    {agentStatus === 'idle' 
                      ? 'Ready to help with your next task'
                      : 'Working on your request...'
                    }
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Recent Assistance</h4>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground">
                    • Generated React component boilerplate
                  </div>
                  <div className="text-xs text-muted-foreground">
                    • Optimized database queries
                  </div>
                  <div className="text-xs text-muted-foreground">
                    • Fixed TypeScript type errors
                  </div>
                </div>
              </div>

              <Button className="w-full" asChild>
                <Link href="/workspace">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Start New Conversation
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
