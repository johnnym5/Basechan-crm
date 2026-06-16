
"use client";

import { useState } from 'react';
import { analyzeTranscript, type TranscriptAnalysisOutput } from '@/ai/flows/transcript-analysis-flow';
import { useToast } from '@/hooks/use-toast';

/**
 * Academic Intelligence Hook
 * Interfaces with the Genkit Transcript Analysis Flow.
 */
export function useTranscriptAnalysis() {
  const [analyzing, setAnalyzing] = useState(false);
  const { toast } = useToast();

  const performAudit = async (dataUri: string): Promise<TranscriptAnalysisOutput | null> => {
    setAnalyzing(true);
    try {
      toast({
        title: "Intelligence Audit Initialized",
        description: "Gemini Vision is parsing academic metadata...",
      });

      const result = await analyzeTranscript({ documentDataUri: dataUri });
      
      toast({
        title: "Audit Complete",
        description: `Successfully extracted profile for ${result.studentName}.`,
      });

      return result;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Audit Fault",
        description: "The intelligence service could not establish a reliable parse of this document.",
      });
      return null;
    } finally {
      setAnalyzing(false);
    }
  };

  return {
    analyzing,
    performAudit
  };
}
