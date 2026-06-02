'use server';
/**
 * @fileOverview Intelligence Node: Transcript Audit.
 * 
 * Parses academic documents using Gemini Vision to extract CGPA and degree metadata.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TranscriptAnalysisInputSchema = z.object({
  documentDataUri: z.string().describe("A photo or scan of a transcript, as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type TranscriptAnalysisInput = z.infer<typeof TranscriptAnalysisInputSchema>;

const TranscriptAnalysisOutputSchema = z.object({
  studentName: z.string(),
  institution: z.string(),
  degreeTitle: z.string(),
  cgpa: z.number(),
  maxCgpa: z.number(),
  graduationYear: z.number(),
  summary: z.string().describe('A clinical audit summary of the candidate performance.'),
});
export type TranscriptAnalysisOutput = z.infer<typeof TranscriptAnalysisOutputSchema>;

const prompt = ai.definePrompt({
  name: 'analyzeTranscriptPrompt',
  input: { schema: TranscriptAnalysisInputSchema },
  output: { schema: TranscriptAnalysisOutputSchema },
  prompt: `You are an expert academic compliance officer for basechan international.
You are tasked with auditing a student transcript to extract clinical metadata for the SIS registry.

Transcript Image: {{media url=documentDataUri}}

Instructions:
1. Parse the image to identify the student's full name and institution.
2. Identify the specific degree title and the final CGPA.
3. Note the graduation year if available.
4. Provide a clinical summary of the academic performance (e.g., 'Strong STEM focus', 'High yield for postgraduate research').
5. If the document is not a transcript, set fields to 'Unknown' and state the error in the summary.`,
});

export const analyzeTranscriptFlow = ai.defineFlow(
  {
    name: 'analyzeTranscriptFlow',
    inputSchema: TranscriptAnalysisInputSchema,
    outputSchema: TranscriptAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function analyzeTranscript(input: TranscriptAnalysisInput): Promise<TranscriptAnalysisOutput> {
  return analyzeTranscriptFlow(input);
}
