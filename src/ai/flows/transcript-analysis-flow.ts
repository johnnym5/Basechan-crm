
'use server';
/**
 * @fileOverview Academic Transcript Intelligence Flow.
 * 
 * - analyzeTranscript - Extracts academic profile data from images/PDFs.
 * - TranscriptAnalysisInput - Data URI of the academic document.
 * - TranscriptAnalysisOutput - Structured academic profile metadata.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TranscriptAnalysisInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A base64 encoded string or data URI of the transcript (PDF/Image). Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type TranscriptAnalysisInput = z.infer<typeof TranscriptAnalysisInputSchema>;

const TranscriptAnalysisOutputSchema = z.object({
  studentName: z.string().describe('The full legal name found on the transcript.'),
  institution: z.string().describe('The name of the university or school.'),
  degreeTitle: z.string().describe('The qualification obtained (e.g. BSc Computer Science).'),
  cgpa: z.number().describe('The cumulative grade point average.'),
  maxCgpa: z.number().describe('The maximum possible GPA scale (e.g. 4.0 or 5.0).'),
  graduationYear: z.number().describe('The year of completion.'),
  summary: z.string().describe('A brief professional summary of academic performance.'),
});
export type TranscriptAnalysisOutput = z.infer<typeof TranscriptAnalysisOutputSchema>;

const transcriptPrompt = ai.definePrompt({
  name: 'transcriptAnalysisPrompt',
  input: { schema: TranscriptAnalysisInputSchema },
  output: { schema: TranscriptAnalysisOutputSchema },
  prompt: `You are an elite University Admissions Auditor for BSIhub.
  
  TASK:
  Analyze the attached academic transcript and extract a high-fidelity academic profile.
  
  REQUIREMENTS:
  1. Identify the student's legal name.
  2. Identify the awarding institution.
  3. Extract the final CGPA and the scale used (e.g., if it says 3.5/4.0, cgpa is 3.5 and maxCgpa is 4.0).
  4. Identify the degree title and completion year.
  
  TRANSCRIPT DATA:
  {{media url=documentDataUri}}
  
  If any data is ambiguous, use your best professional judgment based on the visual layout of the document.`,
});

const transcriptAnalysisFlow = ai.defineFlow(
  {
    name: 'transcriptAnalysisFlow',
    inputSchema: TranscriptAnalysisInputSchema,
    outputSchema: TranscriptAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await transcriptPrompt(input);
    if (!output) throw new Error("Intelligence Node failed to parse document.");
    return output;
  }
);

export async function analyzeTranscript(input: TranscriptAnalysisInput): Promise<TranscriptAnalysisOutput> {
  return transcriptAnalysisFlow(input);
}
