
'use server';

/**
 * @fileOverview An AI admissions consultant for student-school matching.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MatchStudentInputSchema = z.object({
  studentProfile: z.object({
    name: z.string(),
    lastQualification: z.string().optional(),
    gpa: z.string().optional(),
    englishScore: z.string().optional(),
    preferredCountry: z.string().optional(),
    budget: z.number().optional(),
  }),
  availableSchools: z.array(z.object({
    name: z.string(),
    country: z.string(),
    intakeStatus: z.string(),
  })),
});
export type MatchStudentInput = z.infer<typeof MatchStudentInputSchema>;

const MatchStudentOutputSchema = z.object({
  topMatches: z.array(z.object({
    schoolName: z.string(),
    reasoning: z.string(),
    compatibilityScore: z.number().min(0).max(100),
  })),
  strategicAdvice: z.string(),
  missingDocuments: z.array(z.string()).optional(),
});
export type MatchStudentOutput = z.infer<typeof MatchStudentOutputSchema>;

export async function matchStudent(input: MatchStudentInput): Promise<MatchStudentOutput> {
  return matchStudentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'matchStudentPrompt',
  input: { schema: MatchStudentInputSchema },
  output: { schema: MatchStudentOutputSchema },
  prompt: `You are an elite study-abroad admissions consultant for BSIhub.
Analyze the following student profile and match them with the most suitable partner schools from our authorized registry.

Student Profile:
- Name: {{{studentProfile.name}}}
- Qualification: {{{studentProfile.lastQualification}}}
- GPA/Grade: {{{studentProfile.gpa}}}
- English Score: {{{studentProfile.englishScore}}}
- Preferred Country: {{{studentProfile.preferredCountry}}}
- Annual Budget: {{{studentProfile.budget}}}

Available Institutional Registry:
{{#each availableSchools}}
- {{name}} ({{country}}) - Intake: {{intakeStatus}}
{{/each}}

Identify the top 3 institutional matches based on academic compatibility and budget. Provide strategic advice on how to improve their application.`,
});

const matchStudentFlow = ai.defineFlow(
  {
    name: 'matchStudentFlow',
    inputSchema: MatchStudentInputSchema,
    outputSchema: MatchStudentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) throw new Error('AI Consultant failed to generate matching logic.');
    return output;
  }
);
