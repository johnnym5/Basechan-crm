'use server';
/**
 * @fileOverview Smart School Discovery AI Agent.
 * 
 * - discoverSchools - Searches the web for institutions and extracts full dossier data.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SchoolDiscoveryInputSchema = z.object({
  name: z.string().optional().describe('Name of the school.'),
  city: z.string().optional().describe('Target city.'),
  state: z.string().optional().describe('Target state.'),
  country: z.string().optional().describe('Target country.'),
  type: z.string().optional().describe('School type (University, College, etc.)'),
  keywords: z.string().optional().describe('Custom keywords like "scholarship", "intake 2026".'),
});

const SchoolDiscoveryOutputSchema = z.object({
  schools: z.array(z.object({
    name: z.string(),
    type: z.enum(["nursery", "primary", "secondary", "college", "university", "training_center", "other"]),
    level: z.array(z.string()),
    address: z.string(),
    city: z.string(),
    state: z.string(),
    country: z.string(),
    phone: z.string(),
    email: z.string(),
    website: z.string(),
    socialLinks: z.array(z.string()),
    description: z.string(),
    intakeStatus: z.enum(["accepting", "not_accepting", "unknown", "needs_review"]),
    intakeEvidence: z.array(z.object({
      sourceUrl: z.string(),
      sourceTitle: z.string(),
      excerpt: z.string(),
      checkedAt: z.number(),
    })),
    programmes: z.array(z.object({
      name: z.string().describe('Title of the program/course.'),
      level: z.string().describe('Bachelors, Masters, etc.'),
      tuition: z.string().optional().describe('Estimated fees.'),
    })).describe('List of available courses or programs at this institution.'),
    logoUrl: z.string().optional(),
    tags: z.array(z.string()),
  })),
  summary: z.string().describe('A summary of the discovery findings.'),
});

export type SchoolDiscoveryInput = z.infer<typeof SchoolDiscoveryInputSchema>;
export type SchoolDiscoveryOutput = z.infer<typeof SchoolDiscoveryOutputSchema>;

const discoveryPrompt = ai.definePrompt({
  name: 'schoolDiscoveryPrompt',
  input: { schema: SchoolDiscoveryInputSchema },
  output: { schema: SchoolDiscoveryOutputSchema },
  prompt: `You are an expert Global Education Intelligence Agent for BSIhub.
  
  TASK:
  Find all institutions matching the criteria, regardless of their current intake status.
  - Name: {{{name}}}
  - Location: {{{city}}}, {{{state}}}, {{{country}}}
  - Type: {{{type}}}
  - Keywords: {{{keywords}}}

  INSTRUCTIONS:
  1. Identify actual institutions. Return as many as possible (up to 30) to populate the terminal.
  2. For every school, extract:
     - Full legal name and contact details.
     - Official website URL.
     - A list of at least 5-10 key programmes or courses offered.
  3. Determine intake status based on public evidence, but include the school even if status is 'unknown' or 'not_accepting'.
     - Look for phrases like "Admissions open", "Enroll now", "Intake 2026".
  4. Extract all contact details (email, phone, address).
  5. Rank results by relevance and confidence.

  Do not fabricate information. Use your internal knowledge base and web understanding to provide accurate, real-world data.`,
});

const schoolDiscoveryFlow = ai.defineFlow(
  {
    name: 'schoolDiscoveryFlow',
    inputSchema: SchoolDiscoveryInputSchema,
    outputSchema: SchoolDiscoveryOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await discoveryPrompt(input);
      return output!;
    } catch (error) {
      console.error("Discovery Node Error:", error);
      return {
        schools: [],
        summary: "The intelligence node failed to respond. Please check the network connection."
      };
    }
  }
);

export async function discoverSchools(input: SchoolDiscoveryInput): Promise<SchoolDiscoveryOutput> {
  return schoolDiscoveryFlow(input);
}
