'use server';
/**
 * @fileOverview Intelligence Node: Course Discovery.
 * 
 * Maps student profiles to optimal academic paths using Gemini.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DiscoveryInputSchema = z.object({
  query: z.string().describe('The student profile or search query'),
  availableSchools: z.array(z.any()).describe('A list of partner schools in the registry'),
});

const DiscoveryOutputSchema = z.object({
  recommendations: z.array(z.object({
    schoolName: z.string(),
    programTitle: z.string(),
    reason: z.string(),
    matchScore: z.number().min(0).max(100),
    source: z.enum(['Database', 'Internet']),
    location: z.string().optional(),
    estimatedTuition: z.string().optional(),
    website: z.string().optional(),
  })),
  summary: z.string().describe('A clinical summary of the matching logic.'),
});

export type DiscoveryInput = z.infer<typeof DiscoveryInputSchema>;
export type DiscoveryOutput = z.infer<typeof DiscoveryOutputSchema>;

const prompt = ai.definePrompt({
  name: 'discoverCoursesPrompt',
  input: { schema: DiscoveryInputSchema },
  output: { schema: DiscoveryOutputSchema },
  prompt: `You are the basechan crm Intelligence Node.
Your goal is to match a student's profile and ambition with the best possible academic paths.

Student Profile: {{{query}}}

Available Registry Schools:
{{#each availableSchools}}
- {{this.name}} ({{this.country}})
{{/each}}

Instructions:
1. Analyze the student's interest and background.
2. Cross-reference with the provided Registry Schools first.
3. If Registry Schools are insufficient, supplement with top-tier global institutions (mark source as 'Internet').
4. Calculate a matchScore (0-100) based on academic fit and geographic preference.
5. Provide a summary explaining why these paths are high-yield for the candidate.`,
});

export const discoverCoursesFlow = ai.defineFlow(
  {
    name: 'discoverCoursesFlow',
    inputSchema: DiscoveryInputSchema,
    outputSchema: DiscoveryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  return discoverCoursesFlow(input);
}
