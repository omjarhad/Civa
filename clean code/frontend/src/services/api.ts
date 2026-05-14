// API client for FastAPI backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface DocumentRequest {
  type: string;
  topic: string;
  requirements?: string[];
  format?: string;
  industry?: string;
  standard?: string;
  companyName?: string;
  department?: string;
  targetAudience?: string;
  complexity?: string;
  customFields?: Record<string, any>;
  language?: string;
}

export interface DocumentResponse {
  title: string;
  content: string;
  documentId: string;
  version: string;
  date: string;
  metadata: {
    wordCount: number;
    sections: string[];
    documentType: string;
    industry?: string;
    standard?: string;
    complexity?: string;
    targetAudience?: string;
    generatedAt: string;
    lastModified: string;
  };
}

export interface ChatRequest {
  message: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  context?: string;
  language?: string;  // User's preferred language for translation
}

export interface ChatResponse {
  response: string;
  conversationId?: string;
}

export interface ProfileUpdateRequest {
  first_name?: string;
  last_name?: string;
}

export interface ProfileResponse {
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
  status: string;
  created_at: string;
  last_login?: string;
}

export interface ProfileUpdateResponse {
  success: boolean;
  message: string;
  profile?: ProfileResponse;
}

export interface QuizRequest {
  topic: string;
  numberOfQuestions?: number;
  difficulty?: string;
  standard?: string;
}

export interface QuizResponse {
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }>;
  topic: string;
  totalQuestions: number;
}

export interface AuditChecklistRequest {
  standard: string;
  industry?: string;
  scope?: string;
}

export interface AuditChecklistResponse {
  title: string;
  standard: string;
  items: Array<{
    id: string;
    clause: string;
    requirement: string;
    evidence: string;
    status?: string;
  }>;
  totalItems: number;
  questionnaire_id?: string;
  status?: string;
}

class APIClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Document Generation
  async generateDocument(request: DocumentRequest): Promise<DocumentResponse> {
    return this.request<DocumentResponse>('/api/documents/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Chat
  async sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/api/chat/message', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Quiz Generation
  async generateQuiz(request: QuizRequest): Promise<QuizResponse> {
    return this.request<QuizResponse>('/api/quiz/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Audit Checklist
  async generateAuditChecklist(request: AuditChecklistRequest): Promise<AuditChecklistResponse> {
    return this.request<AuditChecklistResponse>('/api/audit/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Vault - Upload Document with RAG
  async uploadDocument(file: File, documentId?: string, category?: string): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    if (documentId) formData.append('document_id', documentId);
    if (category) formData.append('category', category);

    const response = await fetch(`${this.baseURL}/api/vault/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Vault - RAG Chat with Documents
  async chatWithDocument(request: ChatRequest): Promise<ChatResponse> {
    return this.request<ChatResponse>('/api/vault/chat', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Vault - Semantic Search
  async semanticSearch(query: string, topK: number = 5, category?: string): Promise<any> {
    return this.request('/api/vault/search', {
      method: 'POST',
      body: JSON.stringify({ query, top_k: topK, category }),
    });
  }

  // Vault - Document Summary
  async summarizeDocument(documentId: string): Promise<any> {
    return this.request(`/api/vault/summary/${documentId}`, {
      method: 'POST',
    });
  }

  // Vault - RAG Stats
  async getVaultStats(): Promise<any> {
    return this.request('/api/vault/stats');
  }

  // Vault - Delete Document from Vector Store
  async deleteDocumentFromVault(documentId: string): Promise<any> {
    return this.request(`/api/vault/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  // Password Reset
  async requestPasswordReset(email: string): Promise<{ message: string; success: boolean }> {
    return this.request('/api/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async confirmPasswordReset(data: {
    token: string;
    new_password: string;
    confirm_password: string;
  }): Promise<{ message: string; success: boolean }> {
    return this.request('/api/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async validateResetToken(token: string): Promise<{ valid: boolean; message: string; email?: string }> {
    return this.request(`/api/auth/password-reset/validate-token/${token}`);
  }

  async changePassword(data: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }): Promise<{ message: string; success: boolean }> {
    return this.request('/api/auth/password/change', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Health Check
  async healthCheck(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/health');
  }

  // Profile Management
  async getProfile(): Promise<ProfileResponse> {
    return this.request<ProfileResponse>('/api/profile/me');
  }

  async updateProfile(data: ProfileUpdateRequest): Promise<ProfileUpdateResponse> {
    return this.request<ProfileUpdateResponse>('/api/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new APIClient();
