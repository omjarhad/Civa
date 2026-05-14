import { useState } from 'react';
import { apiClient, QuizRequest, QuizResponse } from '@/services/api';

export function useQuizNew() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateQuiz = async (request: QuizRequest): Promise<QuizResponse | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await apiClient.generateQuiz(request);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate quiz';
      setError(errorMessage);
      console.error('Quiz generation error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateQuiz,
    isGenerating,
    error,
  };
}
