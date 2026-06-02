'use server';
/**
 * @fileOverview Intelligence Node: School Discovery.
 * 
 * Uses Gemini to search for institutional metadata and intake signals.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SchoolDiscoveryInputSchema = z.object({
  name: z.string().optional().describe('Name of the institution to search for'),
  city: z.string().optional().describe('City of the institution'),
  state: z.string().optional().describe('State or province'),
  country: z.string().optional().describe('Country of the institution'),
  type: z.string().optional().describe('Type of institution: university, college, etc.'),
  keywords: z.string().optional().describe('Additional search keywords: scholarship, intake, etc.'),
});

const SchoolDiscoveryOutputSchema = z.object({
  schools: z.array(z.object({
    name: z.string(),
    type: z.string(),
    level: z.array(z.string()),
    address: z.string(),
    city: z.string(),
    state: z.string(),
    country: z.string(),
    phone: z.string(),
    email: z.string(),
    website: z.string(),
    description: z.string(),
    intakeStatus: z.enum(['accepting', 'not_accepting', 'unknown', 'needs_review']),
    programmes: z.array(z.object({
      name: z.string(),
      level: z.string(),
      tuition: z.string(),
    })),
    tags: z.array(z.string()),
  })),
  summary: z.string().describe('A clinical summary of the search results.'),
});

export type SchoolDiscoveryInput = z.infer<typeof SchoolDiscoveryInputSchema>;
export type SchoolDiscoveryOutput = z.infer<typeof SchoolDiscoveryOutputSchema>;

const prompt = ai.definePrompt({
  name: 'discoverSchoolsPrompt',
  input: { schema: SchoolDiscoveryInputSchema },
  output: { schema: SchoolDiscoveryOutputSchema },
  prompt: `You are an expert academic recruitment agent for basechan international.
Your task is to identify and retrieve high-fidelity metadata for educational institutions based on the provided parameters.

Name: {{{name}}}
Location: {{{city}}}, {{{state}}}, {{{country}}}
Type: {{{type}}}
Keywords: {{{keywords}}}

Instructions:
1. Search your knowledge base for the most accurate details for the requested institution.
2. If multiple institutions match, provide the top 3 results.
3. For "intakeStatus", verify if they are currently accepting applications for upcoming cycles.
4. Provide a professional clinical summary of your findings.`,
});

export const discoverSchoolsFlow = ai.defineFlow(
  {
    name: 'discoverSchoolsFlow',
    inputSchema: SchoolDiscoveryInputSchema,
    outputSchema: SchoolDiscoveryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function discoverSchools(input: SchoolDiscoveryInput): Promise<SchoolDiscoveryOutput> {
  return discoverSchoolsFlow(input);
}
