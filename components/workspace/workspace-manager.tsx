'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Settings, 
  Users, 
  Plus, 
  MoreHorizontal,
  Crown,
  Shield,
  User,
  Mail,
  UserPlus,
  UserMinus,
  Edit,
  Trash2,
  Save,
  X,
  Copy,
  ExternalLink
} from 'lucide-react'
import { toast } from 'sonner'

interface WorkspaceMember {
  id: string
  name: string
  email: string
  image?: string
  role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER'
  joinedAt: string
  lastActive: string
}

interface WorkspaceManagerProps {
  workspaceId: string
}

export function WorkspaceManager({ workspaceId }: WorkspaceManagerProps) {
  const { data: session } = useSession()
  const { currentWorkspace } = useWorkspaceStore()
  
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'MEMBER' | 'ADMIN'>('MEMBER')

  // Mock workspace data
  const [workspaceData, setWorkspaceData] = useState({
    name: currentWorkspace?.name || 'My Workspace',
    description: currentWorkspace?.description || 'A collaborative workspace for development',
    slug: currentWorkspace?.slug || 'my-workspace',
    isPublic: false,
    allowGuestAccess: false,
  })

  const [members, setMembers] = useState<WorkspaceMember[]>([
    {
      id: '1',
      name: session?.user?.name || 'You',
      email: session?.user?.email || 'you@example.com',
      image: session?.user?.image,
      role: 'OWNER',
      joinedAt: '2024-01-01',
      lastActive: '2 minutes ago',
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      role: 'ADMIN',
      joinedAt: '2024-01-15',
      lastActive: '1 hour ago',
    },
    {
      id: '3',
      name: 'Mike Chen',
      email: 'mike@example.com',
      role: 'MEMBER',
      joinedAt: '2024-02-01',
      lastActive: '1 day ago',
    },
  ])

  const [stats, setStats] = useState({
    totalMembers: 3,
    activeMembers: 2,
    totalFiles: 42,
    totalChats: 15,
    storageUsed: 2.4, // GB
    storageLimit: 10, // GB
  })

  const currentUserRole = members.find(m => m.email === session?.user?.email)?.role || 'MEMBER'
  const canManageMembers = currentUserRole === 'OWNER' || currentUserRole === 'ADMIN'
  const canEditWorkspace = currentUserRole === 'OWNER' || currentUserRole === 'ADMIN'

  const handleSaveWorkspace = async () => {
    setIsLoading(true)
    try {
      // TODO: Implement workspace update API
      console.log('Saving workspace:', workspaceData)
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success('Workspace updated successfully')
    } catch (error) {
      toast.error('Failed to update workspace')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) return

    setIsLoading(true)
    try {
      // TODO: Implement member invitation API
      console.log('Inviting member:', { email: inviteEmail, role: inviteRole })
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setIsInviteDialogOpen(false)
      setInviteEmail('')
      setInviteRole('MEMBER')
      toast.success('Invitation sent successfully')
    } catch (error) {
      toast.error('Failed to send invitation')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (members.length === 1) {
      toast.error('Cannot remove the last member')
      return
    }

    try {
      // TODO: Implement member removal API
      console.log('Removing member:', memberId)
      setMembers(members.filter(m => m.id !== memberId))
      toast.success('Member removed successfully')
    } catch (error) {
      toast.error('Failed to remove member')
    }
  }

  const handleChangeRole = async (memberId: string, newRole: WorkspaceMember['role']) => {
    try {
      // TODO: Implement role change API
      console.log('Changing role:', { memberId, newRole })
      setMembers(members.map(m => 
        m.id === memberId ? { ...m, role: newRole } : m
      ))
      toast.success('Role updated successfully')
    } catch (error) {
      toast.error('Failed to update role')
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
        return <Crown className="h-4 w-4 text-yellow-500" />
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-blue-500" />
      default:
        return <User className="h-4 w-4 text-gray-500" />
    }
  }

  const getRoleBadge = (role: string) => {
    const variants = {
      OWNER: 'default',
      ADMIN: 'secondary',
      MEMBER: 'outline',
      VIEWER: 'outline',
    } as const

    return (
      <Badge variant={variants[role as keyof typeof variants] || 'outline'}>
        {role}
      </Badge>
    )
  }

  const storagePercentage = (stats.storageUsed / stats.storageLimit) * 100

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Workspace Settings</h2>
          <p className="text-muted-foreground">
            Manage your workspace configuration and team members
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Members</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalMembers}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.activeMembers} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Files</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalFiles}</div>
                <p className="text-xs text-muted-foreground">
                  +5 this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Conversations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalChats}</div>
                <p className="text-xs text-muted-foreground">
                  +3 today
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Storage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.storageUsed}GB</div>
                <Progress value={storagePercentage} className="h-2 mt-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.storageLimit}GB limit
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Workspace Information</CardTitle>
              <CardDescription>
                Basic information about your workspace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Name</Label>
                  <p className="text-sm text-muted-foreground">{workspaceData.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Slug</Label>
                  <p className="text-sm text-muted-foreground">{workspaceData.slug}</p>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm text-muted-foreground">{workspaceData.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-sm font-medium">Workspace URL:</Label>
                <code className="text-sm bg-muted px-2 py-1 rounded">
                  /workspace/{workspaceData.slug}
                </code>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Team Members</h3>
              <p className="text-sm text-muted-foreground">
                Manage who has access to this workspace
              </p>
            </div>
            
            {canManageMembers && (
              <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite Member
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Invite Team Member</DialogTitle>
                    <DialogDescription>
                      Send an invitation to join this workspace
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="invite-email">Email Address</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        placeholder="colleague@example.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invite-role">Role</Label>
                      <select
                        id="invite-role"
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as 'MEMBER' | 'ADMIN')}
                        className="w-full p-2 border rounded-md"
                      >
                        <option value="MEMBER">Member</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleInviteMember} disabled={isLoading || !inviteEmail.trim()}>
                      {isLoading ? 'Sending...' : 'Send Invitation'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="space-y-0">
                {members.map((member, index) => (
                  <div key={member.id} className={`flex items-center justify-between p-4 ${index !== members.length - 1 ? 'border-b' : ''}`}>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={member.image} />
                        <AvatarFallback>
                          {member.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{member.name}</p>
                          {getRoleIcon(member.role)}
                          {getRoleBadge(member.role)}
                        </div>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                        <p className="text-xs text-muted-foreground">
                          Last active: {member.lastActive}
                        </p>
                      </div>
                    </div>

                    {canManageMembers && member.role !== 'OWNER' && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleChangeRole(member.id, 'ADMIN')}>
                            Make Admin
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleChangeRole(member.id, 'MEMBER')}>
                            Make Member
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleRemoveMember(member.id)}
                          >
                            <UserMinus className="h-4 w-4 mr-2" />
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          {canEditWorkspace ? (
            <Card>
              <CardHeader>
                <CardTitle>Workspace Settings</CardTitle>
                <CardDescription>
                  Configure your workspace preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="workspace-name">Workspace Name</Label>
                    <Input
                      id="workspace-name"
                      value={workspaceData.name}
                      onChange={(e) => setWorkspaceData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workspace-slug">Workspace Slug</Label>
                    <Input
                      id="workspace-slug"
                      value={workspaceData.slug}
                      onChange={(e) => setWorkspaceData(prev => ({ ...prev, slug: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="workspace-description">Description</Label>
                  <Textarea
                    id="workspace-description"
                    value={workspaceData.description}
                    onChange={(e) => setWorkspaceData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <Button onClick={handleSaveWorkspace} disabled={isLoading}>
                  <Save className="h-4 w-4 mr-2" />
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">
                  You don't have permission to modify workspace settings.
                </p>
              </CardContent>
            </Card>
          )}

          {currentUserRole === 'OWNER' && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600">Danger Zone</CardTitle>
                <CardDescription>
                  Irreversible and destructive actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Workspace
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
