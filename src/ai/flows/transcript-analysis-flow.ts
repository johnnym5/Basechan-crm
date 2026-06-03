'use server';
/**
 * @fileOverview Intelligence Node: Transcript Audit.
 *
 * Uses Gemini Vision to extract CGPA and academic history from documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranscriptAnalysisInputSchema = z.object({
  documentDataUri: z.string().describe("A photo or scan of a transcript as a base64 Data URI."),
});
export type TranscriptAnalysisInput = z.infer<typeof TranscriptAnalysisInputSchema>;

const TranscriptAnalysisOutputSchema = z.object({
  studentName: z.string(),
  institution: z.string(),
  degreeTitle: z.string(),
  cgpa: z.number(),
  maxCgpa: z.number(),
  graduationYear: z.number(),
  summary: z.string(),
});
export type TranscriptAnalysisOutput = z.infer<typeof TranscriptAnalysisOutputSchema>;

export async function analyzeTranscript(input: TranscriptAnalysisInput): Promise<TranscriptAnalysisOutput> {
  const { output } = await ai.generate({
    prompt: [
      { text: "You are a clinical academic auditor. Analyze this transcript scan and extract the following metadata: student name, awarding institution, degree title, final CGPA, maximum possible CGPA (e.g. 4.0 or 5.0), and graduation year." },
      { media: { url: input.documentDataUri, contentType: 'image/jpeg' } }
    ],
    output: { schema: TranscriptAnalysisOutputSchema }
  });
  return output!;
}
