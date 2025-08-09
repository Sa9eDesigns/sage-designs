'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Settings, 
  Brain, 
  Users, 
  Shield, 
  Palette, 
  Code, 
  Terminal, 
  FileText,
  Bell,
  Globe,
  Key,
  Trash2,
  Save,
  RotateCcw,
  Plus,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { toast } from 'sonner'

interface WorkspaceSettings {
  general: {
    name: string
    description: string
    visibility: 'private' | 'public' | 'team'
    defaultLanguage: string
    timezone: string
  }
  ai: {
    model: string
    temperature: number
    maxTokens: number
    enableAutoComplete: boolean
    enableCodeGeneration: boolean
    enableDocumentAnalysis: boolean
    customPrompts: Array<{ id: string; name: string; prompt: string }>
  }
  editor: {
    theme: string
    fontSize: number
    fontFamily: string
    tabSize: number
    wordWrap: boolean
    lineNumbers: boolean
    minimap: boolean
    formatOnSave: boolean
  }
  terminal: {
    shell: string
    fontSize: number
    fontFamily: string
    theme: string
    scrollback: number
    bellSound: boolean
  }
  collaboration: {
    allowGuests: boolean
    defaultRole: 'viewer' | 'editor' | 'admin'
    enableComments: boolean
    enableRealTimeEditing: boolean
    enablePresence: boolean
  }
  notifications: {
    email: boolean
    desktop: boolean
    mentions: boolean
    taskUpdates: boolean
    fileChanges: boolean
    systemAlerts: boolean
  }
  security: {
    twoFactorAuth: boolean
    sessionTimeout: number
    allowedDomains: string[]
    ipWhitelist: string[]
    auditLog: boolean
  }
  integrations: {
    github: { enabled: boolean; token?: string }
    slack: { enabled: boolean; webhook?: string }
    discord: { enabled: boolean; webhook?: string }
    jira: { enabled: boolean; url?: string; token?: string }
  }
}

const DEFAULT_SETTINGS: WorkspaceSettings = {
  general: {
    name: 'My Workspace',
    description: '',
    visibility: 'private',
    defaultLanguage: 'en',
    timezone: 'UTC',
  },
  ai: {
    model: 'gemini-2.0-flash-exp',
    temperature: 0.7,
    maxTokens: 4096,
    enableAutoComplete: true,
    enableCodeGeneration: true,
    enableDocumentAnalysis: true,
    customPrompts: [],
  },
  editor: {
    theme: 'dark',
    fontSize: 14,
    fontFamily: 'JetBrains Mono',
    tabSize: 2,
    wordWrap: false,
    lineNumbers: true,
    minimap: false,
    formatOnSave: true,
  },
  terminal: {
    shell: 'bash',
    fontSize: 14,
    fontFamily: 'JetBrains Mono',
    theme: 'dark',
    scrollback: 1000,
    bellSound: false,
  },
  collaboration: {
    allowGuests: false,
    defaultRole: 'viewer',
    enableComments: true,
    enableRealTimeEditing: true,
    enablePresence: true,
  },
  notifications: {
    email: true,
    desktop: true,
    mentions: true,
    taskUpdates: true,
    fileChanges: false,
    systemAlerts: true,
  },
  security: {
    twoFactorAuth: false,
    sessionTimeout: 24,
    allowedDomains: [],
    ipWhitelist: [],
    auditLog: true,
  },
  integrations: {
    github: { enabled: false },
    slack: { enabled: false },
    discord: { enabled: false },
    jira: { enabled: false },
  },
}

export function WorkspaceSettings({ className }: { className?: string }) {
  const { currentWorkspace } = useWorkspaceStore()
  const [settings, setSettings] = useState<WorkspaceSettings>(DEFAULT_SETTINGS)
  const [hasChanges, setHasChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const updateSettings = useCallback((section: keyof WorkspaceSettings, updates: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], ...updates }
    }))
    setHasChanges(true)
  }, [])

  const handleSave = useCallback(async () => {
    setIsSaving(true)
    try {
      // Save settings to backend
      await new Promise(resolve => setTimeout(resolve, 1000)) // Mock API call
      setHasChanges(false)
      toast.success('Settings saved successfully')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }, [])

  const handleReset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    setHasChanges(false)
    toast.success('Settings reset to defaults')
  }, [])

  const addCustomPrompt = useCallback(() => {
    const newPrompt = {
      id: `prompt_${Date.now()}`,
      name: 'New Prompt',
      prompt: 'Enter your custom prompt here...'
    }
    updateSettings('ai', {
      customPrompts: [...settings.ai.customPrompts, newPrompt]
    })
  }, [settings.ai.customPrompts, updateSettings])

  const removeCustomPrompt = useCallback((promptId: string) => {
    updateSettings('ai', {
      customPrompts: settings.ai.customPrompts.filter(p => p.id !== promptId)
    })
  }, [settings.ai.customPrompts, updateSettings])

  const addAllowedDomain = useCallback((domain: string) => {
    if (domain && !settings.security.allowedDomains.includes(domain)) {
      updateSettings('security', {
        allowedDomains: [...settings.security.allowedDomains, domain]
      })
    }
  }, [settings.security.allowedDomains, updateSettings])

  const removeAllowedDomain = useCallback((domain: string) => {
    updateSettings('security', {
      allowedDomains: settings.security.allowedDomains.filter(d => d !== domain)
    })
  }, [settings.security.allowedDomains, updateSettings])

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b">
        <div className="flex items-center gap-3">
          <Settings className="h-6 w-6" />
          <div>
            <h1 className="text-2xl font-semibold">Workspace Settings</h1>
            <p className="text-sm text-muted-foreground">
              Configure your workspace preferences and integrations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isSaving}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          )}
          
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Settings Content */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-8">
              <TabsTrigger value="general" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                General
              </TabsTrigger>
              <TabsTrigger value="ai" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                AI
              </TabsTrigger>
              <TabsTrigger value="editor" className="flex items-center gap-2">
                <Code className="h-4 w-4" />
                Editor
              </TabsTrigger>
              <TabsTrigger value="terminal" className="flex items-center gap-2">
                <Terminal className="h-4 w-4" />
                Terminal
              </TabsTrigger>
              <TabsTrigger value="collaboration" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Team
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Alerts
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Security
              </TabsTrigger>
              <TabsTrigger value="integrations" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Apps
              </TabsTrigger>
            </TabsList>

            {/* General Settings */}
            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Workspace Information</CardTitle>
                  <CardDescription>
                    Basic information about your workspace
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="workspace-name">Workspace Name</Label>
                      <Input
                        id="workspace-name"
                        value={settings.general.name}
                        onChange={(e) => updateSettings('general', { name: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="visibility">Visibility</Label>
                      <Select
                        value={settings.general.visibility}
                        onValueChange={(value) => updateSettings('general', { visibility: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="private">Private</SelectItem>
                          <SelectItem value="team">Team</SelectItem>
                          <SelectItem value="public">Public</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={settings.general.description}
                      onChange={(e) => updateSettings('general', { description: e.target.value })}
                      placeholder="Describe your workspace..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="language">Default Language</Label>
                      <Select
                        value={settings.general.defaultLanguage}
                        onValueChange={(value) => updateSettings('general', { defaultLanguage: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="es">Spanish</SelectItem>
                          <SelectItem value="fr">French</SelectItem>
                          <SelectItem value="de">German</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Select
                        value={settings.general.timezone}
                        onValueChange={(value) => updateSettings('general', { timezone: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UTC">UTC</SelectItem>
                          <SelectItem value="America/New_York">Eastern Time</SelectItem>
                          <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                          <SelectItem value="Europe/London">London</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI Settings */}
            <TabsContent value="ai" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>AI Model Configuration</CardTitle>
                  <CardDescription>
                    Configure AI model settings and behavior
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ai-model">AI Model</Label>
                      <Select
                        value={settings.ai.model}
                        onValueChange={(value) => updateSettings('ai', { model: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gemini-2.0-flash-exp">Gemini 2.0 Flash</SelectItem>
                          <SelectItem value="gpt-4">GPT-4</SelectItem>
                          <SelectItem value="claude-3">Claude 3</SelectItem>
                          <SelectItem value="mistral-large">Mistral Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="temperature">Temperature: {settings.ai.temperature}</Label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={settings.ai.temperature}
                        onChange={(e) => updateSettings('ai', { temperature: parseFloat(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="max-tokens">Max Tokens</Label>
                    <Input
                      id="max-tokens"
                      type="number"
                      value={settings.ai.maxTokens}
                      onChange={(e) => updateSettings('ai', { maxTokens: parseInt(e.target.value) })}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">AI Features</h4>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="auto-complete">Auto-completion</Label>
                        <p className="text-sm text-muted-foreground">
                          Enable AI-powered code completion
                        </p>
                      </div>
                      <Switch
                        id="auto-complete"
                        checked={settings.ai.enableAutoComplete}
                        onCheckedChange={(checked) => updateSettings('ai', { enableAutoComplete: checked })}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="code-generation">Code Generation</Label>
                        <p className="text-sm text-muted-foreground">
                          Enable AI code generation from natural language
                        </p>
                      </div>
                      <Switch
                        id="code-generation"
                        checked={settings.ai.enableCodeGeneration}
                        onCheckedChange={(checked) => updateSettings('ai', { enableCodeGeneration: checked })}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="document-analysis">Document Analysis</Label>
                        <p className="text-sm text-muted-foreground">
                          Enable AI analysis of uploaded documents
                        </p>
                      </div>
                      <Switch
                        id="document-analysis"
                        checked={settings.ai.enableDocumentAnalysis}
                        onCheckedChange={(checked) => updateSettings('ai', { enableDocumentAnalysis: checked })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Custom Prompts
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addCustomPrompt}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Prompt
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Create custom prompts for specific use cases
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {settings.ai.customPrompts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No custom prompts yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {settings.ai.customPrompts.map((prompt) => (
                        <Card key={prompt.id} className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <Input
                                value={prompt.name}
                                onChange={(e) => {
                                  const updatedPrompts = settings.ai.customPrompts.map(p =>
                                    p.id === prompt.id ? { ...p, name: e.target.value } : p
                                  )
                                  updateSettings('ai', { customPrompts: updatedPrompts })
                                }}
                                placeholder="Prompt name"
                              />
                              <Textarea
                                value={prompt.prompt}
                                onChange={(e) => {
                                  const updatedPrompts = settings.ai.customPrompts.map(p =>
                                    p.id === prompt.id ? { ...p, prompt: e.target.value } : p
                                  )
                                  updateSettings('ai', { customPrompts: updatedPrompts })
                                }}
                                placeholder="Enter your prompt..."
                                rows={3}
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCustomPrompt(prompt.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Other tabs would continue here... */}
            {/* For brevity, I'll add placeholders for the remaining tabs */}
            
            <TabsContent value="editor" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Editor Preferences</CardTitle>
                  <CardDescription>Customize your code editor experience</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Code className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Editor settings coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="terminal" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Terminal Configuration</CardTitle>
                  <CardDescription>Configure terminal appearance and behavior</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Terminal className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Terminal settings coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="collaboration" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Team Collaboration</CardTitle>
                  <CardDescription>Manage team access and collaboration features</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Collaboration settings coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>Control when and how you receive notifications</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Notification settings coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Configure security and access controls</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Security settings coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="integrations" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>External Integrations</CardTitle>
                  <CardDescription>Connect with external services and tools</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Globe className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Integration settings coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
    </div>
  )
}
