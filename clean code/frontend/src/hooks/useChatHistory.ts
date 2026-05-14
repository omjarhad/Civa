import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'assistant';
  timestamp: Date;
  documentContent?: string;
  documentTitle?: string;
  documentType?: string;
  metadata?: {
    industry?: string;
    standard?: string;
    complexity?: string;
    targetAudience?: string;
    wordCount?: number;
    sections?: string[];
  };
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  documentCount: number;
}

interface UseChatHistoryReturn {
  // Current session
  currentSession: ChatSession | null;
  messages: ChatMessage[];
  
  // Session management
  sessions: ChatSession[];
  createNewSession: (title?: string) => void;
  loadSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  updateSessionTitle: (sessionId: string, title: string) => void;
  
  // Message management
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  updateMessage: (messageId: string, updates: Partial<ChatMessage>) => void;
  deleteMessage: (messageId: string) => void;
  clearCurrentSession: () => void;
  
  // History management
  exportHistory: () => void;
  importHistory: (data: any) => void;
  clearAllHistory: () => void;
  
  // Search and filtering
  searchMessages: (query: string) => ChatMessage[];
  getSessionsByDateRange: (startDate: Date, endDate: Date) => ChatSession[];
  
  // Statistics
  getTotalDocuments: () => number;
  getRecentSessions: (limit?: number) => ChatSession[];
}

export const useChatHistory = (): UseChatHistoryReturn => {
  const [sessions, setSessions] = useLocalStorage<ChatSession[]>('chat_sessions', []);
  const [currentSessionId, setCurrentSessionId] = useLocalStorage<string | null>('current_session_id', null);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);

  // Load current session on mount or when currentSessionId changes
  useEffect(() => {
    if (currentSessionId) {
      const session = sessions.find(s => s.id === currentSessionId);
      if (session) {
        // Convert date strings back to Date objects
        const sessionWithDates = {
          ...session,
          createdAt: new Date(session.createdAt),
          updatedAt: new Date(session.updatedAt),
          messages: session.messages.map(msg => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        };
        setCurrentSession(sessionWithDates);
      } else {
        // Session not found, create a new one only if no sessions exist
        if (sessions.length === 0) {
          createNewSession();
        } else {
          // Use the most recent session
          setCurrentSessionId(sessions[0].id);
        }
      }
    } else if (sessions.length === 0) {
      // No current session and no sessions exist, create a new one
      createNewSession();
    } else {
      // No current session but sessions exist, use the most recent
      setCurrentSessionId(sessions[0].id);
    }
  }, [currentSessionId, sessions]);

  const generateSessionTitle = (firstMessage?: string): string => {
    if (firstMessage) {
      // Extract key terms for title
      const words = firstMessage.toLowerCase().split(' ');
      const keywords = words.filter(word => 
        word.length > 3 && 
        !['create', 'write', 'generate', 'make', 'need', 'want', 'please', 'can', 'you'].includes(word)
      );
      
      if (keywords.length > 0) {
        return keywords.slice(0, 3).map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ') + ' Document';
      }
    }
    
    const now = new Date();
    return `Chat ${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const createNewSession = useCallback((title?: string) => {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();
    
    const newSession: ChatSession = {
      id: sessionId,
      title: title || 'New Chat',
      messages: [],
      createdAt: now,
      updatedAt: now,
      documentCount: 0
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(sessionId);
    setCurrentSession(newSession);
  }, [setSessions, setCurrentSessionId]);

  const loadSession = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId);
  }, [setCurrentSessionId]);

  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    
    if (currentSessionId === sessionId) {
      const remainingSessions = sessions.filter(s => s.id !== sessionId);
      if (remainingSessions.length > 0) {
        setCurrentSessionId(remainingSessions[0].id);
      } else {
        createNewSession();
      }
    }
  }, [setSessions, currentSessionId, sessions, createNewSession]);

  const updateSessionTitle = useCallback((sessionId: string, title: string) => {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, title, updatedAt: new Date() }
        : session
    ));
  }, [setSessions]);

  const addMessage = useCallback((message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    if (!currentSession) return;

    const newMessage: ChatMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };

    const updatedSession = {
      ...currentSession,
      messages: [...currentSession.messages, newMessage],
      updatedAt: new Date(),
      documentCount: newMessage.documentContent ? currentSession.documentCount + 1 : currentSession.documentCount
    };

    // Auto-generate title from first user message
    if (currentSession.messages.length === 0 && message.type === 'user' && currentSession.title === 'New Chat') {
      updatedSession.title = generateSessionTitle(message.content);
    }

    setCurrentSession(updatedSession);
    setSessions(prev => prev.map(session => 
      session.id === currentSession.id ? updatedSession : session
    ));
  }, [currentSession, setSessions]);

  const updateMessage = useCallback((messageId: string, updates: Partial<ChatMessage>) => {
    if (!currentSession) return;

    const updatedSession = {
      ...currentSession,
      messages: currentSession.messages.map(msg => 
        msg.id === messageId ? { ...msg, ...updates } : msg
      ),
      updatedAt: new Date()
    };

    setCurrentSession(updatedSession);
    setSessions(prev => prev.map(session => 
      session.id === currentSession.id ? updatedSession : session
    ));
  }, [currentSession, setSessions]);

  const deleteMessage = useCallback((messageId: string) => {
    if (!currentSession) return;

    const updatedSession = {
      ...currentSession,
      messages: currentSession.messages.filter(msg => msg.id !== messageId),
      updatedAt: new Date()
    };

    setCurrentSession(updatedSession);
    setSessions(prev => prev.map(session => 
      session.id === currentSession.id ? updatedSession : session
    ));
  }, [currentSession, setSessions]);

  const clearCurrentSession = useCallback(() => {
    if (!currentSession) return;

    const updatedSession = {
      ...currentSession,
      messages: [],
      updatedAt: new Date(),
      documentCount: 0
    };

    setCurrentSession(updatedSession);
    setSessions(prev => prev.map(session => 
      session.id === currentSession.id ? updatedSession : session
    ));
  }, [currentSession, setSessions]);

  const exportHistory = useCallback(() => {
    const exportData = {
      sessions,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat_history_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [sessions]);

  const importHistory = useCallback((data: any) => {
    try {
      if (data.sessions && Array.isArray(data.sessions)) {
        setSessions(data.sessions);
        if (data.sessions.length > 0) {
          setCurrentSessionId(data.sessions[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to import history:', error);
    }
  }, [setSessions, setCurrentSessionId]);

  const clearAllHistory = useCallback(() => {
    setSessions([]);
    setCurrentSessionId(null);
    createNewSession();
  }, [setSessions, setCurrentSessionId, createNewSession]);

  const searchMessages = useCallback((query: string): ChatMessage[] => {
    const searchTerm = query.toLowerCase();
    const allMessages: ChatMessage[] = [];

    sessions.forEach(session => {
      session.messages.forEach(message => {
        if (
          message.content.toLowerCase().includes(searchTerm) ||
          message.documentTitle?.toLowerCase().includes(searchTerm) ||
          message.documentType?.toLowerCase().includes(searchTerm)
        ) {
          allMessages.push({
            ...message,
            timestamp: new Date(message.timestamp)
          });
        }
      });
    });

    return allMessages.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [sessions]);

  const getSessionsByDateRange = useCallback((startDate: Date, endDate: Date): ChatSession[] => {
    return sessions.filter(session => {
      const sessionDate = new Date(session.createdAt);
      return sessionDate >= startDate && sessionDate <= endDate;
    });
  }, [sessions]);

  const getTotalDocuments = useCallback((): number => {
    return sessions.reduce((total, session) => total + session.documentCount, 0);
  }, [sessions]);

  const getRecentSessions = useCallback((limit: number = 5): ChatSession[] => {
    return sessions
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, limit);
  }, [sessions]);

  return {
    // Current session
    currentSession,
    messages: currentSession?.messages || [],
    
    // Session management
    sessions,
    createNewSession,
    loadSession,
    deleteSession,
    updateSessionTitle,
    
    // Message management
    addMessage,
    updateMessage,
    deleteMessage,
    clearCurrentSession,
    
    // History management
    exportHistory,
    importHistory,
    clearAllHistory,
    
    // Search and filtering
    searchMessages,
    getSessionsByDateRange,
    
    // Statistics
    getTotalDocuments,
    getRecentSessions
  };
};
