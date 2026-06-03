'use server';
/**
 * @fileOverview Intelligence Node: School Discovery.
 *
 * Analyzes web search parameters to find and categorize global institutions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SchoolDiscoveryInputSchema = z.object({
  name: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  type: z.string(),
  keywords: z.string().optional(),
});
export type SchoolDiscoveryInput = z.infer<typeof SchoolDiscoveryInputSchema>;

const SchoolDiscoveryOutputSchema = z.object({
  schools: z.array(z.object({
    name: z.string(),
    city: z.string(),
    country: z.string(),
    website: z.string(),
    type: z.string(),
    description: z.string(),
    intakeStatus: z.enum(['accepting', 'not_accepting', 'unknown', 'needs_review']),
    programmes: z.array(z.object({
      name: z.string(),
      level: z.string(),
      tuition: z.string()
    })),
    tags: z.array(z.string())
  })),
  summary: z.string(),
});
export type SchoolDiscoveryOutput = z.infer<typeof SchoolDiscoveryOutputSchema>;

export async function discoverSchools(input: SchoolDiscoveryInput): Promise<SchoolDiscoveryOutput> {
  const { output } = await ai.generate({
    prompt: `Act as a global institutional researcher. Find information about ${input.type} institutions in ${input.city || 'any city'}, ${input.country || 'any country'}.
    Specific focus: ${input.name || 'none'}
    Additional criteria: ${input.keywords || 'none'}
    
    Return a list of institutions with their current intake status, brief description, and 3-5 example programs they offer.
    Categorize intake as 'accepting' if it's currently open for applications.`,
    output: { schema: SchoolDiscoveryOutputSchema }
  });
  return output!;
}
