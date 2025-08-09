'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Share, 
  Bookmark, 
  MoreHorizontal, 
  Plus, 
  Star,
  Heart,
  Eye,
  Settings,
  User,
  Paperclip,
  Image,
  Mic,
  Send,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Maximize2,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SAGELayoutProps {
  children: React.ReactNode
  title?: string
  subtitle?: string
  showComputer?: boolean
  isLive?: boolean
}

export function SAGELayout({
  children,
  title = "SAGE Designs Workspace",
  subtitle = "What can I help you create today?",
  showComputer = false,
  isLive = false
}: SAGELayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [message, setMessage] = useState('')
  const [isThinking, setIsThinking] = useState(false)

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white">
      {/* Left Sidebar */}
      <div className={cn(
        "flex flex-col border-r border-gray-800 transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-80"
      )}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold">S</span>
            </div>
            {!sidebarCollapsed && (
              <span className="font-semibold text-lg">SAGE Designs</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="text-gray-400 hover:text-white"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* New Task Button */}
        <div className="p-4 border-b border-gray-800">
          <Button className="w-full bg-gray-800 hover:bg-gray-700 text-white border-gray-600">
            <Plus className="h-4 w-4 mr-2" />
            {!sidebarCollapsed && "New task"}
          </Button>
        </div>

        {/* Task List */}
        <ScrollArea className="flex-1">
          <div className="p-2">
            {/* User Avatar */}
            <div className="flex items-center gap-2 p-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold">AI</span>
              </div>
              {!sidebarCollapsed && (
                <div>
                  <div className="text-sm font-medium">Favorites</div>
                  <div className="text-xs text-gray-400">Scheduled</div>
                </div>
              )}
            </div>

            {/* Task Items */}
            <div className="space-y-1">
              <TaskItem
                title="Building a NextJs Video Con..."
                time="07:01"
                status="active"
                collapsed={sidebarCollapsed}
              />
              <TaskItem
                title="Popular VLM Models on Hug..."
                time="13:16"
                collapsed={sidebarCollapsed}
              />
            </div>
          </div>
        </ScrollArea>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Share className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <User className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Search className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{title}</h1>
              {subtitle && (
                <p className="text-sm text-gray-400">{subtitle}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Share className="h-4 w-4" />
              Share
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Star className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex">
          {/* Main Chat/Content */}
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 p-6">
              {children}
            </ScrollArea>

            {/* Thinking Indicator */}
            {isThinking && (
              <div className="px-6 py-2">
                <div className="flex items-center gap-2 text-blue-400">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-sm">Thinking</span>
                </div>
              </div>
            )}

            {/* Message Input */}
            <div className="p-6 border-t border-gray-800">
              <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-3">
                <Button variant="ghost" size="sm" className="text-gray-400">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-gray-400">
                  <Image className="h-4 w-4" />
                </Button>
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Send message to SAGE"
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-400"
                />
                <Button variant="ghost" size="sm" className="text-gray-400">
                  <Mic className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => setIsThinking(true)}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Right Panel - Computer/Browser */}
          {showComputer && (
            <div className="w-96 border-l border-gray-800 flex flex-col">
              {/* Computer Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gray-700 rounded flex items-center justify-center">
                    <Eye className="h-3 w-3" />
                  </div>
                  <span className="font-medium">SAGE's Computer</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <Maximize2 className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Computer Content */}
              <div className="flex-1 bg-gray-900 p-4">
                <div className="text-xs text-gray-400 mb-2">
                  SAGE is using Browser
                </div>
                <div className="text-xs text-gray-500 mb-4">
                  Scrolling to bottom
                </div>
                
                {/* Browser Simulation */}
                <div className="bg-white rounded text-black p-4 text-xs">
                  <div className="space-y-2">
                    <div className="font-semibold">Research Results</div>
                    <div className="space-y-1">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="flex justify-between">
                          <span>Item {i + 1}</span>
                          <span className="text-gray-500">Details</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Media Controls */}
              <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-2 mb-2">
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <SkipBack className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <Play className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <SkipForward className="h-3 w-3" />
                  </Button>
                  <div className="flex-1 h-1 bg-gray-700 rounded">
                    <div className="w-3/4 h-full bg-blue-500 rounded"></div>
                  </div>
                  {isLive && (
                    <Badge variant="destructive" className="text-xs">
                      live
                    </Badge>
                  )}
                </div>
                
                {/* Status */}
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>SAGE is working: Research and collect VLM model data...</span>
                  <span>1/4</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Task Item Component
function TaskItem({ 
  title, 
  time, 
  status = 'default', 
  collapsed = false 
}: { 
  title: string
  time: string
  status?: 'active' | 'default'
  collapsed?: boolean
}) {
  return (
    <div className={cn(
      "flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors",
      status === 'active' ? "bg-gray-800" : "hover:bg-gray-800/50"
    )}>
      <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
        <span className="text-xs font-bold">M</span>
      </div>
      {!collapsed && (
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">{title}</div>
          <div className="text-xs text-gray-400">{time}</div>
        </div>
      )}
    </div>
  )
}
