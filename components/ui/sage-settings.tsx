'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { 
  Settings,
  User,
  Bell,
  Shield,
  Calendar,
  Cloud,
  Link,
  HelpCircle,
  X,
  Monitor,
  Sun,
  Moon
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SAGESettingsProps {
  children: React.ReactNode
}

export function SAGESettings({ children }: SAGESettingsProps) {
  const [activeSection, setActiveSection] = useState('general')
  const [theme, setTheme] = useState('dark')
  const [language, setLanguage] = useState('english')
  const [notifications, setNotifications] = useState({
    exclusiveContent: true,
    taskProcessing: true,
    emailUpdates: false
  })

  const sections = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'general', label: 'Settings', icon: Settings },
    { id: 'usage', label: 'Usage', icon: Bell },
    { id: 'data', label: 'Data controls', icon: Shield },
    { id: 'scheduled', label: 'Scheduled tasks', icon: Calendar },
    { id: 'cloud', label: 'Cloud browser', icon: Cloud },
    { id: 'connected', label: 'Connected apps', icon: Link },
    { id: 'help', label: 'Get help', icon: HelpCircle },
  ]

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[600px] bg-[#1a1a1a] border-gray-700 text-white p-0">
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-64 bg-[#0f0f0f] border-r border-gray-700 p-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-sm font-bold">S</span>
              </div>
              <span className="font-semibold text-lg">SAGE Designs</span>
            </div>
            
            <nav className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
                      activeSection === section.id
                        ? "bg-gray-800 text-white"
                        : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {section.label}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-semibold">Settings</h2>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                  <X className="h-4 w-4" />
                </Button>
              </DialogTrigger>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeSection === 'general' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">General</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-300 mb-2 block">
                          Language
                        </label>
                        <Select value={language} onValueChange={setLanguage}>
                          <SelectTrigger className="w-48 bg-gray-800 border-gray-600">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-600">
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="spanish">Spanish</SelectItem>
                            <SelectItem value="french">French</SelectItem>
                            <SelectItem value="german">German</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-4">Appearance</h3>
                    
                    <div className="grid grid-cols-3 gap-3 w-fit">
                      <ThemeOption
                        theme="light"
                        label="Light"
                        icon={Sun}
                        selected={theme === 'light'}
                        onClick={() => setTheme('light')}
                      />
                      <ThemeOption
                        theme="dark"
                        label="Dark"
                        icon={Moon}
                        selected={theme === 'dark'}
                        onClick={() => setTheme('dark')}
                      />
                      <ThemeOption
                        theme="system"
                        label="Follow System"
                        icon={Monitor}
                        selected={theme === 'system'}
                        onClick={() => setTheme('system')}
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-4">Personalization</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Receive exclusive content</div>
                          <div className="text-sm text-gray-400">
                            Get exclusive offers, event updates, excellent case examples and new feature guides.
                          </div>
                        </div>
                        <Switch
                          checked={notifications.exclusiveContent}
                          onCheckedChange={(checked) => 
                            setNotifications(prev => ({ ...prev, exclusiveContent: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Email me when my queued task starts processing</div>
                          <div className="text-sm text-gray-400">
                            When enabled, we'll send you a handy email once your task finishes queuing and begins processing, so you can easily check its progress. You can change this setting anytime.
                          </div>
                        </div>
                        <Switch
                          checked={notifications.taskProcessing}
                          onCheckedChange={(checked) => 
                            setNotifications(prev => ({ ...prev, taskProcessing: checked }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Manage Cookies</span>
                      <Button variant="outline" size="sm" className="border-gray-600 text-gray-300">
                        Manage
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'account' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium">Account Settings</h3>
                  <div className="text-gray-400">
                    Account management features coming soon...
                  </div>
                </div>
              )}

              {activeSection === 'usage' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium">Usage Statistics</h3>
                  <div className="text-gray-400">
                    Usage analytics and statistics coming soon...
                  </div>
                </div>
              )}

              {/* Add other sections as needed */}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ThemeOption({ 
  theme, 
  label, 
  icon: Icon, 
  selected, 
  onClick 
}: {
  theme: string
  label: string
  icon: any
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors",
        selected
          ? "border-blue-500 bg-blue-500/10"
          : "border-gray-600 hover:border-gray-500"
      )}
    >
      <div className={cn(
        "w-12 h-8 rounded border flex items-center justify-center",
        theme === 'light' ? "bg-white border-gray-300" :
        theme === 'dark' ? "bg-gray-900 border-gray-600" :
        "bg-gradient-to-r from-white to-gray-900 border-gray-400"
      )}>
        <Icon className={cn(
          "h-3 w-3",
          theme === 'light' ? "text-gray-900" : "text-gray-100"
        )} />
      </div>
      <span className="text-xs font-medium">{label}</span>
    </button>
  )
}
