'use client'

import { useState } from 'react'
import { WorkspaceAIAssistant } from '@/components/workspace/ai-assistant'
import { SAGESettings } from '@/components/ui/sage-settings'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Settings,
  User,
  Bell,
  Search,
  Plus,
  Star,
  Heart,
  Eye,
  Share,
  Bookmark,
  MoreHorizontal,
  Code,
  Terminal,
  Globe,
  Zap,
  Target,
  TrendingUp,
  Users,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Maximize2,
  X,
  Brain,
  Lightbulb,
  Activity,
  BarChart3,
  FolderTree,
  CheckSquare,
  Organize3,
  MessageSquare
} from 'lucide-react'

export default function SageDemo() {
  const [showSettings, setShowSettings] = useState(false)

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Demo Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 text-center">
        <h1 className="text-xl font-bold">SAGE Designs Interface Demo</h1>
        <p className="text-sm opacity-90">Redesigned UI based on the SAGE Designs AI assistant interface</p>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-6">
        <div className="grid gap-6">
          {/* Feature Overview */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Key Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <FeatureCard
                icon={MessageSquare}
                title="AI Chat Interface"
                description="Interactive chat with AI assistant"
                color="from-blue-500 to-blue-600"
              />
              <FeatureCard
                icon={Brain}
                title="Smart Insights"
                description="AI-powered workspace analysis"
                color="from-purple-500 to-purple-600"
              />
              <FeatureCard
                icon={Activity}
                title="Task Management"
                description="Real-time task tracking"
                color="from-green-500 to-green-600"
              />
              <FeatureCard
                icon={Settings}
                title="Advanced Settings"
                description="Comprehensive configuration"
                color="from-orange-500 to-orange-600"
              />
            </div>
          </div>

          {/* Settings Demo */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Settings Interface</h2>
              <SAGESettings>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Settings className="h-4 w-4 mr-2" />
                  Open Settings
                </Button>
              </SAGESettings>
            </div>
            <p className="text-gray-400">
              Click the button above to see the SAGE Designs settings modal with dark theme,
              sidebar navigation, and modern controls.
            </p>
          </div>

          {/* AI Assistant Demo */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">AI Assistant Interface</h2>
            <p className="text-gray-400 mb-6">
              The redesigned AI assistant interface with SAGE Designs layout, dark theme,
              and interactive components.
            </p>
            
            <WorkspaceAIAssistant 
              workspaceId="demo-workspace"
              workspaceName="Sage Designs"
            />
          </div>

          {/* Design System */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Design System</h2>
            <div className="grid gap-6">
              {/* Colors */}
              <div>
                <h3 className="text-lg font-medium text-white mb-3">Color Palette</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <ColorSwatch color="bg-[#0a0a0a]" label="Background" />
                  <ColorSwatch color="bg-gray-900" label="Surface" />
                  <ColorSwatch color="bg-gray-800" label="Elevated" />
                  <ColorSwatch color="bg-blue-600" label="Primary" />
                  <ColorSwatch color="bg-purple-600" label="Secondary" />
                  <ColorSwatch color="bg-green-600" label="Success" />
                  <ColorSwatch color="bg-red-600" label="Error" />
                  <ColorSwatch color="bg-yellow-600" label="Warning" />
                </div>
              </div>

              {/* Typography */}
              <div>
                <h3 className="text-lg font-medium text-white mb-3">Typography</h3>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-white">Heading 1</div>
                  <div className="text-xl font-semibold text-white">Heading 2</div>
                  <div className="text-lg font-medium text-white">Heading 3</div>
                  <div className="text-base text-gray-300">Body text</div>
                  <div className="text-sm text-gray-400">Small text</div>
                  <div className="text-xs text-gray-500">Caption</div>
                </div>
              </div>

              {/* Components */}
              <div>
                <h3 className="text-lg font-medium text-white mb-3">Components</h3>
                <div className="flex flex-wrap gap-3">
                  <Button className="bg-blue-600 hover:bg-blue-700">Primary Button</Button>
                  <Button variant="outline" className="border-gray-600 text-gray-300">
                    Secondary Button
                  </Button>
                  <Button variant="ghost" className="text-gray-400">
                    Ghost Button
                  </Button>
                  <Badge className="bg-blue-600">Primary Badge</Badge>
                  <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                    Secondary Badge
                  </Badge>
                  <Badge variant="outline" className="border-gray-600 text-gray-300">
                    Outline Badge
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  color 
}: {
  icon: any
  title: string
  description: string
  color: string
}) {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center mb-3`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <h3 className="font-medium text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  )
}

function ColorSwatch({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-8 h-8 rounded border border-gray-600 ${color}`}></div>
      <span className="text-sm text-gray-300">{label}</span>
    </div>
  )
}
