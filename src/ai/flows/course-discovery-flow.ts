'use server';
/**
 * @fileOverview Global Course & University Discovery Engine.
 * 
 * - discoverCourses - Performs a dual-layer scan: local database and global internet search.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DiscoveryInputSchema = z.object({
  query: z.string().describe('The user\'s natural language search or student goal.'),
  availableSchools: z.array(z.any()).describe('Current list of schools and programs in the local database.'),
});

const DiscoveryOutputSchema = z.object({
  recommendations: z.array(z.object({
    schoolName: z.string(),
    programTitle: z.string(),
    reason: z.string().describe('Why this is a good match.'),
    matchScore: z.number().min(0).max(100),
    source: z.enum(['Registry', 'Internet']).describe('Whether this was found in our database or via global discovery.'),
    location: z.string().optional().describe('Country and City of the institution.'),
    estimatedTuition: z.string().optional().describe('Estimated annual tuition fees.'),
    website: z.string().optional().describe('Official website URL of the institution.'),
  })),
  summary: z.string().describe('A brief overview of the search results and discovery path.'),
});

export type DiscoveryInput = z.infer<typeof DiscoveryInputSchema>;
export type DiscoveryOutput = z.infer<typeof DiscoveryOutputSchema>;

// Define prompt with stabilized model identifier
const discoveryPrompt = ai.definePrompt({
  name: 'courseDiscoveryPrompt',
  input: { schema: DiscoveryInputSchema },
  output: { schema: DiscoveryOutputSchema },
  model: 'googleai/gemini-1.5-flash',
  prompt: `You are an expert Global Study Abroad Intelligence Agent for Basechan International.
  
  TASK:
  Analyze the student goal: "{{{query}}}"
  
  SCANNING PROTOCOL:
  1. FIRST, check the internal Database for exact matches:
  {{#each availableSchools}}
  - School: {{{name}}} ({{{country}}})
    Programs: {{#each programmes}} {{{name}}} ({{{tuition}}}); {{/each}}
  {{/each}}

  2. SECOND, perform a global discovery scan (using your internal knowledge of the web) to find institutions and courses that are NOT in our database but match the student's requirements perfectly. 
  
  3. COMBINE the results. Prioritize high-quality matches.
  
  For each recommendation, clearly identify if it is from our 'Registry' or found via 'Internet' discovery.
  Include the official website URL for Internet results.
  Include estimated tuition and location for Internet results.
  Provide a matchScore (0-100) and clear reasoning.`,
});

// Define flow at top level for stability
const courseDiscoveryFlow = ai.defineFlow(
  {
    name: 'courseDiscoveryFlow',
    inputSchema: DiscoveryInputSchema,
    outputSchema: DiscoveryOutputSchema,
  },
  async (input) => {
    // Execute prompt using the defined flow logic
    const { output } = await discoveryPrompt(input);
    return output!;
  }
);

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  return courseDiscoveryFlow(input);
}
