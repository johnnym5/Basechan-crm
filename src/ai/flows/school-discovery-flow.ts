
'use server';
/**
 * @fileOverview Smart School Discovery AI Agent.
 * 
 * - discoverSchools - Searches the web for institutions and verifies intake status.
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
  Find schools and verify their intake status based on the following criteria:
  - Name: {{{name}}}
  - Location: {{{city}}}, {{{state}}}, {{{country}}}
  - Type: {{{type}}}
  - Keywords: {{{keywords}}}

  INSTRUCTIONS:
  1. Identify actual institutions that exist.
  2. For every school, find its official website or admission page.
  3. CRITICAL: Determine intake status ONLY from verifiable evidence on the web.
     - Look for phrases like "Admissions open", "Enroll now", "Apply here", "Intake 2026".
     - If you find clear evidence, set intakeStatus to 'accepting'.
     - If you find evidence of closure like "Admissions closed" or "Suspended", set to 'not_accepting'.
     - If no explicit admission information is visible, set to 'unknown'.
     - If data is conflicting, set to 'needs_review'.
  4. Extract all contact details (email, phone, address).
  5. Provide the evidence source URL and the specific text excerpt you used to determine intake status.
  6. Rank results by relevance and confidence.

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
