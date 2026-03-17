
'use server';
/**
 * @fileOverview Intelligence flow to scan and identify international partner institutes.
 *
 * - scanInstitutes - A function that handles the discovery of partner schools.
 * - ScanInstitutesInput - The input type for the scan process.
 * - ScanInstitutesOutput - The return type containing identified institutes.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ScanInstitutesInputSchema = z.object({
  region: z.string().optional().describe('Optional region to focus the scan on (e.g. UK, Canada, Europe).'),
});
export type ScanInstitutesInput = z.infer<typeof ScanInstitutesInputSchema>;

const InstituteSchema = z.object({
  name: z.string().describe('The full name of the institution.'),
  location: z.string().describe('The city and country of the institution.'),
  courses: z.array(z.string()).describe('A list of standardized courses/programs offered.'),
  requirements: z.string().describe('A summary of standard entry requirements (e.g. GPA, IELTS).'),
  priceRange: z.string().describe('Average annual tuition fee range (e.g. £15,000 - £25,000).'),
});

const ScanInstitutesOutputSchema = z.object({
  institutes: z.array(InstituteSchema).describe('The list of identified institutions.'),
});
export type ScanInstitutesOutput = z.infer<typeof ScanInstitutesOutputSchema>;

export async function scanInstitutes(input: ScanInstitutesInput): Promise<ScanInstitutesOutput> {
  return scanInstitutesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scanInstitutesPrompt',
  input: { schema: ScanInstitutesInputSchema },
  output: { schema: ScanInstitutesOutputSchema },
  prompt: `You are an institutional intelligence agent for an international recruitment agency.
  
Identify 10 high-demand international partner universities for students.
Focus region: {{#if region}}{{region}}{{else}}Global (UK, Canada, USA, Australia, Europe){{/if}}.

For each institution, provide:
1. Full Name
2. City and Country
3. A list of 5 popular programs (e.g. MSc Data Science, MBA, BEng Civil Engineering)
4. Entry requirements (e.g. 2.2 GPA, 6.5 IELTS)
5. Estimated annual tuition price range.

Ensure the data is professional and formatted for ingestion into a CRM system.`,
});

const scanInstitutesFlow = ai.defineFlow(
  {
    name: 'scanInstitutesFlow',
    inputSchema: ScanInstitutesInputSchema,
    outputSchema: ScanInstitutesOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
