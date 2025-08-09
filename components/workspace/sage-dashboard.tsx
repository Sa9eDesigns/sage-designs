'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SAGELayout } from '@/components/ui/sage-layout'
import { 
  Brain,
  Code,
  Terminal,
  Files,
  MessageSquare,
  BarChart3,
  Globe,
  CheckSquare,
  BookOpen,
  Activity,
  Zap,
  Target,
  TrendingUp,
  Users,
  FolderTree,
  Lightbulb,
  Organize3,
  Plus,
  ArrowRight,
  Clock,
  Star,
  Folder,
  FileText,
  GitBranch,
  Calendar
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface DashboardStats {
  totalWorkspaces: number
  activeChats: number
  filesManaged: number
  tasksCompleted: number
}

interface RecentActivity {
  id: string
  type: 'chat' | 'file' | 'task' | 'workspace'
  title: string
  description: string
  timestamp: Date
  workspace: string
}

interface QuickAction {
  title: string
  description: string
  icon: any
  href: string
  color: string
}

export function SAGEDashboard() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<DashboardStats>({
    totalWorkspaces: 4,
    activeChats: 12,
    filesManaged: 256,
    tasksCompleted: 48
  })

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])

  useEffect(() => {
    // Simulate loading recent activity
    setRecentActivity([
      {
        id: '1',
        type: 'chat',
        title: 'AI Code Review Completed',
        description: 'Reviewed 15 files in Sage Designs workspace',
        timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
        workspace: 'Sage Designs'
      },
      {
        id: '2',
        type: 'task',
        title: 'Documentation Generated',
        description: 'Created API documentation for client portal',
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        workspace: 'Client Portal'
      },
      {
        id: '3',
        type: 'file',
        title: 'Components Organized',
        description: 'Restructured component library files',
        timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        workspace: 'Sage Designs'
      },
      {
        id: '4',
        type: 'workspace',
        title: 'New Workspace Created',
        description: 'Mobile App workspace initialized',
        timestamp: new Date(Date.now() - 14400000), // 4 hours ago
        workspace: 'Mobile App'
      },
      {
        id: '5',
        type: 'chat',
        title: 'Performance Analysis',
        description: 'Analyzed bundle size and optimization opportunities',
        timestamp: new Date(Date.now() - 21600000), // 6 hours ago
        workspace: 'AI Research'
      }
    ])
  }, [])

  const quickActions: QuickAction[] = [
    {
      title: 'Create Workspace',
      description: 'Start a new AI-powered workspace',
      icon: Plus,
      href: '/workspaces',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'AI Chat',
      description: 'Get instant AI assistance',
      icon: MessageSquare,
      href: '/workspace',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Code Analysis',
      description: 'Analyze your codebase',
      icon: BarChart3,
      href: '/workspace',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'File Manager',
      description: 'Organize your project files',
      icon: Files,
      href: '/workspace',
      color: 'from-orange-500 to-orange-600'
    }
  ]

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'chat': return MessageSquare
      case 'file': return Files
      case 'task': return CheckSquare
      case 'workspace': return FolderTree
      default: return Activity
    }
  }

  const getActivityColor = (type: RecentActivity['type']) => {
    switch (type) {
      case 'chat': return 'text-blue-400'
      case 'file': return 'text-green-400'
      case 'task': return 'text-purple-400'
      case 'workspace': return 'text-orange-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <SAGELayout
      title="Dashboard"
      subtitle={`Welcome back, ${session?.user?.name || 'User'}!`}
      showComputer={false}
      isLive={false}
    >
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="text-center py-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}!
          </h2>
          <p className="text-gray-400 text-lg">
            Ready to build something amazing with AI assistance?
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Workspaces"
            value={stats.totalWorkspaces}
            icon={FolderTree}
            color="from-blue-500 to-blue-600"
            change="+2 this week"
          />
          <StatCard
            title="Active Chats"
            value={stats.activeChats}
            icon={MessageSquare}
            color="from-green-500 to-green-600"
            change="+5 today"
          />
          <StatCard
            title="Files Managed"
            value={stats.filesManaged}
            icon={Files}
            color="from-purple-500 to-purple-600"
            change="+23 this week"
          />
          <StatCard
            title="Tasks Completed"
            value={stats.tasksCompleted}
            icon={CheckSquare}
            color="from-orange-500 to-orange-600"
            change="+12 today"
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <QuickActionCard key={index} {...action} />
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Recent Activity</h3>
              <Button variant="outline" size="sm" className="border-gray-600 text-gray-300">
                View All
              </Button>
            </div>
            
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = getActivityIcon(activity.type)
                const colorClass = getActivityColor(activity.type)
                
                return (
                  <div key={activity.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className={cn("h-4 w-4", colorClass)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white">{activity.title}</h4>
                        <p className="text-sm text-gray-400 mb-2">{activity.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {activity.timestamp.toLocaleTimeString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Folder className="h-3 w-3" />
                            {activity.workspace}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Workspace Overview */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Your Workspaces</h3>
              <Button variant="outline" size="sm" asChild className="border-gray-600 text-gray-300">
                <Link href="/workspaces">
                  View All
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </div>
            
            <div className="space-y-4">
              <WorkspacePreview
                name="Sage Designs"
                description="Design system and component library"
                lastActivity="2 hours ago"
                memberCount={1}
                color="from-blue-500 to-blue-600"
              />
              <WorkspacePreview
                name="AI Research Project"
                description="Machine learning research workspace"
                lastActivity="1 day ago"
                memberCount={8}
                color="from-purple-500 to-purple-600"
              />
              <WorkspacePreview
                name="Client Portal"
                description="Customer-facing dashboard"
                lastActivity="3 days ago"
                memberCount={5}
                color="from-green-500 to-green-600"
              />
            </div>
          </div>
        </div>
      </div>
    </SAGELayout>
  )
}

// Component definitions
function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  color, 
  change 
}: {
  title: string
  value: number
  icon: any
  color: string
  change: string
}) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <Badge variant="secondary" className="bg-gray-800 text-gray-300 text-xs">
          {change}
        </Badge>
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-gray-400">{title}</div>
    </div>
  )
}

function QuickActionCard({ 
  title, 
  description, 
  icon: Icon, 
  href, 
  color 
}: QuickAction) {
  return (
    <Link href={href}>
      <div className="group bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-lg p-4 transition-all duration-200 hover:border-gray-600 cursor-pointer">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center mb-3`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <h3 className="font-medium text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
    </Link>
  )
}

function WorkspacePreview({ 
  name, 
  description, 
  lastActivity, 
  memberCount, 
  color 
}: {
  name: string
  description: string
  lastActivity: string
  memberCount: number
  color: string
}) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center`}>
          <Code className="h-4 w-4 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-white">{name}</h4>
          <p className="text-sm text-gray-400">{description}</p>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {lastActivity}
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {memberCount} member{memberCount !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  )
}
