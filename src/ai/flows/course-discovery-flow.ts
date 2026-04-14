
'use server';
/**
 * @fileOverview Automatic Course Discovery Engine.
 * 
 * - discoverCourses - Analyzes student goals and scans the database for matching institutions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DiscoveryInputSchema = z.object({
  query: z.string().describe('The user\'s natural language search or student goal.'),
  availableSchools: z.array(z.any()).describe('Current list of schools and programs in the database.'),
});

const DiscoveryOutputSchema = z.object({
  recommendations: z.array(z.object({
    schoolName: z.string(),
    programTitle: z.string(),
    reason: z.string().describe('Why this is a good match for the student.'),
    matchScore: z.number().min(0).max(100),
  })),
  summary: z.string().describe('A brief overview of the search results.'),
});

export type DiscoveryInput = z.infer<typeof DiscoveryInputSchema>;
export type DiscoveryOutput = z.infer<typeof DiscoveryOutputSchema>;

const discoveryPrompt = ai.definePrompt({
  name: 'courseDiscoveryPrompt',
  input: { schema: DiscoveryInputSchema },
  output: { schema: DiscoveryOutputSchema },
  prompt: `You are an expert Study Abroad Counselor for Basechan International.
  
  Scan the following list of available schools and programs:
  {{#each availableSchools}}
  - School: {{{name}}} ({{{country}}})
    Programs: {{#each programmes}} {{{name}}} ({{{tuition}}}); {{/each}}
  {{/each}}

  Based on the user request: "{{{query}}}", identify the top 3-5 best matches.
  Provide a matchScore (0-100) and a clear reasoning for each recommendation.
  If no good matches are found, suggest the closest alternatives or explain what is missing.`,
});

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  const flow = ai.defineFlow(
    {
      name: 'courseDiscoveryFlow',
      inputSchema: DiscoveryInputSchema,
      outputSchema: DiscoveryOutputSchema,
    },
    async (input) => {
      const { output } = await discoveryPrompt(input);
      return output!;
    }
  );

  return flow(input);
}
