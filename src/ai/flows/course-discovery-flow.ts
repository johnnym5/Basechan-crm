'use server';
/**
 * @fileOverview Intelligence Node: Course Discovery.
 *
 * Matches student profiles with institutional databases using Gemini.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DiscoveryInputSchema = z.object({
  query: z.string().describe('The student requirement or interest query.'),
  availableSchools: z.array(z.any()).describe('List of institutional data nodes.'),
});
export type DiscoveryInput = z.infer<typeof DiscoveryInputSchema>;

const DiscoveryOutputSchema = z.object({
  recommendations: z.array(z.object({
    title: z.string(),
    university: z.string(),
    reason: z.string(),
    tuition: z.string(),
  })),
  summary: z.string(),
});
export type DiscoveryOutput = z.infer<typeof DiscoveryOutputSchema>;

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  const { output } = await ai.generate({
    prompt: `You are an expert academic advisor for Basechan International.
    The user is looking for: ${input.query}
    
    Here is a list of available schools and their programs:
    ${JSON.stringify(input.availableSchools)}
    
    Recommend the top 3 best matching programs. For each, provide the title, university, a brief reason why it matches the student's ambition, and the estimated annual tuition.
    Also provide a brief summary of the search results for the counselor.`,
    output: { schema: DiscoveryOutputSchema }
  });
  return output!;
}
