import { useState } from 'react';
import { apiClient, AuditChecklistRequest, AuditChecklistResponse } from '@/services/api';

export function useAuditNew() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateChecklist = async (request: AuditChecklistRequest): Promise<AuditChecklistResponse | null> => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await apiClient.generateAuditChecklist(request);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate checklist';
      setError(errorMessage);
      console.error('Audit checklist generation error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateChecklist,
    isGenerating,
    error,
  };
}
