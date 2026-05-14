import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Shield,
  Users,
  Database,
  Brain,
  Search,
  Ban,
  CheckCircle,
  Trash2,
  Crown,
  Loader2,
  Info
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { adminApi, User, SystemStats } from "@/services/adminApi"

export default function Admin() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalUsers, setTotalUsers] = useState(0)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showAgentDialog, setShowAgentDialog] = useState(false)
  const [showUserDetailsDialog, setShowUserDetailsDialog] = useState(false)
  const [selectedAgents, setSelectedAgents] = useState<string[]>([])

  const allAgents = [
    { id: "iso_standards", name: "ISO Standards", icon: "📋" },
    { id: "document_first", name: "Document First", icon: "📄" },
    { id: "audit_buddy", name: "Audit Buddy", icon: "✅" },
    { id: "training", name: "Training", icon: "🎓" },
    { id: "vault", name: "Vault", icon: "🔐" }
  ]

  useEffect(() => {
    loadData()
  }, [currentPage, roleFilter, statusFilter, searchQuery])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load users
      const usersResponse = await adminApi.getUsers({
        page: currentPage,
        page_size: 20,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: searchQuery || undefined
      })
      
      setUsers(usersResponse.users)
      setTotalUsers(usersResponse.total)
      
      // Load stats
      const statsData = await adminApi.getStats()
      setStats(statsData)
      
      setLoading(false)
    } catch (error: any) {
      console.error("Error loading admin data:", error)
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to load admin data",
        variant: "destructive",
      })
      setLoading(false)
    }
  }

  const handleSuspendUser = async (userId: string) => {
    try {
      await adminApi.suspendUser(userId)
      toast({
        title: "User Suspended",
        description: "User has been suspended successfully",
      })
      loadData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to suspend user",
        variant: "destructive",
      })
    }
  }

  const handleActivateUser = async (userId: string) => {
    try {
      await adminApi.activateUser(userId)
      toast({
        title: "User Activated",
        description: "User has been activated successfully",
      })
      loadData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to activate user",
        variant: "destructive",
      })
    }
  }

  const handleUpdateAgents = async () => {
    if (!selectedUser) return

    try {
      // Update agents
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/admin/users/${selectedUser.id}/agents`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify({ allowed_agents: selectedAgents })
        }
      )

      if (!response.ok) throw new Error('Failed to update agents')

      console.log('Agents updated, now forcing logout...')

      // Force logout by setting force_logout_after to far future
      // This ensures ANY existing token will be invalidated
      const logoutResponse = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/admin/users/${selectedUser.id}/suspend`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          }
        }
      )

      if (logoutResponse.ok) {
        console.log('User suspended temporarily')
        
        // Immediately reactivate them
        setTimeout(async () => {
          await fetch(
            `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/admin/users/${selectedUser.id}/activate`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
              }
            }
          )
          console.log('User reactivated')
        }, 1000)
      }

      toast({
        title: "Agents Updated",
        description: `Agent access updated for ${selectedUser.email}. User will be logged out shortly.`,
      })
      
      setShowAgentDialog(false)
      loadData()
    } catch (error: any) {
      console.error('Update agents error:', error)
      toast({
        title: "Error",
        description: "Failed to update agent access",
        variant: "destructive",
      })
    }
  }

  const openAgentDialog = (user: User) => {
    setSelectedUser(user)
    setSelectedAgents(user.allowed_agents || allAgents.map(a => a.id))
    setShowAgentDialog(true)
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return

    try {
      await adminApi.deleteUser(userId)
      toast({
        title: "User Deleted",
        description: "User has been deleted successfully",
      })
      loadData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to delete user",
        variant: "destructive",
      })
    }
  }

  const handleMakeSuperAdmin = async (userId: string) => {
    if (!confirm("Are you sure you want to make this user a Super Admin? They will have full system access.")) return

    try {
      await adminApi.makeSuperAdmin(userId)
      toast({
        title: "User Promoted",
        description: "User has been promoted to Super Admin",
      })
      loadData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Failed to promote user",
        variant: "destructive",
      })
    }
  }

  const getRoleBadge = (role: string) => {
    const colors = {
      super_admin: "bg-purple-100 text-purple-800 border-purple-300",
      user: "bg-gray-100 text-gray-800 border-gray-300",
    }
    return colors[role as keyof typeof colors] || colors.user
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      active: "bg-green-100 text-green-800",
      suspended: "bg-red-100 text-red-800",
      inactive: "bg-gray-100 text-gray-800",
    }
    return colors[status as keyof typeof colors] || colors.inactive
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="w-8 h-8 text-purple-600" />
            Super Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage users, monitor system, and control access
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-3xl font-bold">{stats?.total_users || 0}</p>
              </div>
              <Users className="w-10 h-10 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-3xl font-bold text-green-600">{stats?.active_users || 0}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Super Admins</p>
                <p className="text-3xl font-bold text-purple-600">{stats?.super_admins || 0}</p>
              </div>
              <Crown className="w-10 h-10 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">RAG Chunks</p>
                <p className="text-3xl font-bold">{stats?.total_rag_chunks || 0}</p>
              </div>
              <Brain className="w-10 h-10 text-amber-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - User Management Only */}
      <Card className="shadow-medium">
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            View and manage all platform users
          </CardDescription>
        </CardHeader>
        <CardContent>
              {/* Filters */}
              <div className="flex gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users by email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Users Table */}
              <div className="border rounded-lg">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Documents</TableHead>
                        <TableHead>Last Login</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No users found
                          </TableCell>
                        </TableRow>
                      ) : (
                        users.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">
                              <div className="flex flex-col gap-1">
                                <span>{user.email}</span>
                                {user.subscription_status === 'trial' && user.trial_ends_at && (
                                  <Badge className="bg-blue-100 text-blue-800 w-fit text-xs">
                                    Trial: {Math.ceil((new Date(user.trial_ends_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}d left
                                  </Badge>
                                )}
                                {user.subscription_status === 'active' && (
                                  <Badge className="bg-green-100 text-green-800 w-fit text-xs">
                                    Subscribed ${user.subscription_price}/mo
                                  </Badge>
                                )}
                                {user.subscription_status === 'expired' && (
                                  <Badge className="bg-red-100 text-red-800 w-fit text-xs">
                                    Trial Expired
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={getRoleBadge(user.role)}>
                                {user.role === 'super_admin' ? 'Super Admin' : 'User'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusBadge(user.status)}>
                                {user.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{user.document_count}</TableCell>
                            <TableCell>
                              {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                {/* View Details Button - Available for all users */}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setSelectedUser(user)
                                    setShowUserDetailsDialog(true)
                                  }}
                                  title="View user details"
                                >
                                  <Info className="w-4 h-4 text-blue-600" />
                                </Button>
                                
                                {/* Only show suspend/activate for non-super-admin users */}
                                {user.role !== 'super_admin' && (
                                  <>
                                    {user.status === 'active' ? (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleSuspendUser(user.id)}
                                        title="Suspend user"
                                      >
                                        <Ban className="w-4 h-4" />
                                      </Button>
                                    ) : (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleActivateUser(user.id)}
                                        title="Activate user"
                                      >
                                        <CheckCircle className="w-4 h-4" />
                                      </Button>
                                    )}
                                  </>
                                )}
                                {user.role !== 'super_admin' && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleMakeSuperAdmin(user.id)}
                                    title="Make Super Admin"
                                  >
                                    <Crown className="w-4 h-4 text-purple-600" />
                                  </Button>
                                )}
                                {user.role !== 'super_admin' && (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => openAgentDialog(user)}
                                      title="Manage agent access"
                                    >
                                      <Brain className="w-4 h-4 text-blue-600" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-red-600 hover:text-red-700"
                                      onClick={() => handleDeleteUser(user.id)}
                                      title="Delete user"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                )}
              </div>

              {/* Pagination */}
              {totalUsers > 20 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * 20) + 1} to {Math.min(currentPage * 20, totalUsers)} of {totalUsers} users
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentPage(p => p + 1)}
                      disabled={currentPage * 20 >= totalUsers}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

      {/* Agent Management Dialog */}
      <Dialog open={showAgentDialog} onOpenChange={setShowAgentDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Agent Access</DialogTitle>
            <DialogDescription>
              Select which AI agents {selectedUser?.email} can access
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {allAgents.map((agent) => (
              <div key={agent.id} className="flex items-center space-x-3">
                <Checkbox
                  id={agent.id}
                  checked={selectedAgents.includes(agent.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedAgents([...selectedAgents, agent.id])
                    } else {
                      setSelectedAgents(selectedAgents.filter(id => id !== agent.id))
                    }
                  }}
                />
                <label htmlFor={agent.id} className="flex items-center space-x-2 cursor-pointer">
                  <span className="text-lg">{agent.icon}</span>
                  <span className="font-medium">{agent.name}</span>
                </label>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAgentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateAgents}>
              Update Access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Details Dialog */}
      <Dialog open={showUserDetailsDialog} onOpenChange={setShowUserDetailsDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Complete information about {selectedUser?.email}
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg border-b pb-2">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">User ID</p>
                    <p className="font-mono text-xs">{selectedUser.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Role</p>
                    <Badge className={getRoleBadge(selectedUser.role)}>
                      {selectedUser.role === 'super_admin' ? 'Super Admin' : 'User'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge className={getStatusBadge(selectedUser.status)}>
                      {selectedUser.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Subscription Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg border-b pb-2">Subscription Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Subscription Status</p>
                    {selectedUser.subscription_status === 'trial' && selectedUser.trial_ends_at ? (
                      <Badge className="bg-blue-100 text-blue-800">
                        Trial ({Math.max(0, Math.ceil((new Date(selectedUser.trial_ends_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} days left)
                      </Badge>
                    ) : selectedUser.subscription_status === 'active' ? (
                      <Badge className="bg-green-100 text-green-800">Active Subscription</Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800">Expired</Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Price</p>
                    <p className="font-medium text-lg">
                      {selectedUser.subscription_price ? `$${selectedUser.subscription_price}` : 'N/A'}
                    </p>
                  </div>
                  {selectedUser.subscription_status === 'trial' && selectedUser.trial_ends_at && (
                    <div>
                      <p className="text-sm text-muted-foreground">Trial Ends</p>
                      <p className="font-medium">
                        {new Date(selectedUser.trial_ends_at).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {selectedUser.subscription_status === 'active' && selectedUser.subscription_started_at && (
                    <div>
                      <p className="text-sm text-muted-foreground">Subscription Started</p>
                      <p className="font-medium">
                        {new Date(selectedUser.subscription_started_at).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {selectedUser.subscription_status === 'active' && selectedUser.subscription_ends_at && (
                    <div>
                      <p className="text-sm text-muted-foreground">Next Billing Date</p>
                      <p className="font-medium">
                        {new Date(selectedUser.subscription_ends_at).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Subscribed Agents</p>
                    <p className="font-medium">
                      {selectedUser.subscription_plan?.length || selectedUser.allowed_agents?.length || 0} agents
                    </p>
                  </div>
                </div>
              </div>

              {/* Allowed Agents */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg border-b pb-2">Allowed Agents</h3>
                <div className="flex flex-wrap gap-2">
                  {allAgents.map((agent) => {
                    const hasAccess = selectedUser.allowed_agents?.includes(agent.id)
                    return (
                      <Badge
                        key={agent.id}
                        className={hasAccess ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                      >
                        {agent.icon} {agent.name} {hasAccess ? '✓' : '✗'}
                      </Badge>
                    )
                  })}
                </div>
              </div>

              {/* Activity Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg border-b pb-2">Activity</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Account Created</p>
                    <p className="font-medium">
                      {new Date(selectedUser.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Login</p>
                    <p className="font-medium">
                      {selectedUser.last_login 
                        ? new Date(selectedUser.last_login).toLocaleString() 
                        : 'Never'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUserDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
