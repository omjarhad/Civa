import { useState } from 'react';
import { apiClient, DocumentRequest, DocumentResponse } from '@/services/api';

export function useAIDocumentGeneratorNew() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateDocument = async (request: DocumentRequest): Promise<DocumentResponse | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await apiClient.generateDocument(request);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate document';
      setError(errorMessage);
      console.error('Document generation error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateDocument,
    isGenerating,
    error,
  };
}
