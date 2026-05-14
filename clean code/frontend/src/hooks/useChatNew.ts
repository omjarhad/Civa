import { useState } from 'react';
import { apiClient, ChatRequest, ChatResponse } from '@/services/api';

export function useChatNew() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (request: ChatRequest): Promise<string | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiClient.sendChatMessage(request);
      return response.response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      console.error('Chat error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendMessage,
    isLoading,
    error,
  };
}
