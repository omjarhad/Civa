const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const getAuthHeaders = () => {
  // Use admin_token for admin API calls
  const token = localStorage.getItem('admin_token')
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(error.detail || `HTTP ${response.status}`)
  }
  return response.json()
}

export interface User {
  id: string
  email: string
  role: string
  status: string
  created_at: string
  last_login: string | null
  document_count: number
  storage_used: number
  allowed_agents?: string[]
  subscription_status?: string
  trial_ends_at?: string
  subscription_plan?: string[]
  subscription_price?: number
  subscription_started_at?: string
  subscription_ends_at?: string
}

export interface SystemStats {
  total_users: number
  active_users: number
  suspended_users: number
  super_admins: number
  total_documents: number
  total_storage_mb: number
  total_rag_chunks: number
  total_chats: number
  total_quizzes: number
}

export const adminApi = {
  // Get all users
  async getUsers(params?: {
    page?: number
    page_size?: number
    role?: string
    status?: string
    search?: string
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    
    const response = await fetch(`${API_URL}/api/admin/users?${queryParams}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Get user by ID
  async getUser(userId: string) {
    const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Update user
  async updateUser(userId: string, data: { role?: string; status?: string }) {
    const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  // Delete user
  async deleteUser(userId: string) {
    const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Suspend user
  async suspendUser(userId: string) {
    const response = await fetch(`${API_URL}/api/admin/users/${userId}/suspend`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Activate user
  async activateUser(userId: string) {
    const response = await fetch(`${API_URL}/api/admin/users/${userId}/activate`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Make super admin
  async makeSuperAdmin(userId: string) {
    const response = await fetch(`${API_URL}/api/admin/users/${userId}/make-admin`, {
      method: 'POST',
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Get system stats
  async getStats(): Promise<SystemStats> {
    const response = await fetch(`${API_URL}/api/admin/stats`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Get activity logs
  async getActivityLogs(params?: {
    page?: number
    page_size?: number
    user_id?: string
    action?: string
  }) {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    
    const response = await fetch(`${API_URL}/api/admin/activity?${queryParams}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },

  // Sync user (call after login)
  async syncUser(email: string, userId: string) {
    const response = await fetch(`${API_URL}/api/user/sync`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email, user_id: userId }),
    })
    return handleResponse(response)
  },

  // Get current user info
  async getCurrentUserInfo(email: string) {
    const response = await fetch(`${API_URL}/api/user/me?email=${encodeURIComponent(email)}`, {
      headers: getAuthHeaders(),
    })
    return handleResponse(response)
  },
}
