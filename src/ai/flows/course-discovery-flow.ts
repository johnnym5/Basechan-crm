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
    source: z.enum(['Database', 'Internet']).describe('Whether this was found in our records or via global discovery.'),
    location: z.string().optional().describe('Country and City of the institution.'),
    estimatedTuition: z.string().optional().describe('Estimated annual tuition fees.'),
    website: z.string().optional().describe('Official website URL of the institution.'),
  })),
  summary: z.string().describe('A brief overview of the search results and discovery path.'),
});

export type DiscoveryInput = z.infer<typeof DiscoveryInputSchema>;
export type DiscoveryOutput = z.infer<typeof DiscoveryOutputSchema>;

const discoveryPrompt = ai.definePrompt({
  name: 'courseDiscoveryPrompt',
  input: { schema: DiscoveryInputSchema },
  output: { schema: DiscoveryOutputSchema },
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
  
  For each recommendation, clearly identify if it is from our 'Database' or found via 'Internet' discovery.
  Include the official website URL for Internet results.
  Include estimated tuition and location for Internet results.
  Provide a matchScore (0-100) and clear reasoning.`,
});

const courseDiscoveryFlow = ai.defineFlow(
  {
    name: 'courseDiscoveryFlow',
    inputSchema: DiscoveryInputSchema,
    outputSchema: DiscoveryOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await discoveryPrompt(input);
      return output!;
    } catch (error) {
      console.error("Discovery Flow Anomaly:", error);
      return {
        recommendations: [],
        summary: "The Global Discovery Node encountered a connection fault. Please retry the scan."
      };
    }
  }
);

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  return courseDiscoveryFlow(input);
}
