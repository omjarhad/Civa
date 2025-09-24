import { useState, useCallback } from 'react';
import { aiDocumentGenerator, GeneratedDocument, DocumentRequest } from '@/services/aiDocumentGenerator';

interface UseAIDocumentGeneratorReturn {
  generateDocument: (request: string | DocumentRequest) => Promise<GeneratedDocument | null>;
  isGenerating: boolean;
  error: string | null;
  lastGeneratedDocument: GeneratedDocument | null;
  clearError: () => void;
}

export const useAIDocumentGenerator = (): UseAIDocumentGeneratorReturn => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastGeneratedDocument, setLastGeneratedDocument] = useState<GeneratedDocument | null>(null);

  const generateDocument = useCallback(async (request: string | DocumentRequest): Promise<GeneratedDocument | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      let document: GeneratedDocument;
      
      if (typeof request === 'string') {
        document = await aiDocumentGenerator.generateCustomDocument(request);
      } else {
        document = await aiDocumentGenerator.generateDocument(request);
      }

      setLastGeneratedDocument(document);
      return document;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate document';
      setError(errorMessage);
      console.error('Document generation error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    generateDocument,
    isGenerating,
    error,
    lastGeneratedDocument,
    clearError
  };
};
