'use server';
/**
 * @fileOverview Smart School Discovery AI Agent.
 * 
 * - discoverSchools - Searches the web for institutions and extracts full dossier data.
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
    programmes: z.array(z.object({
      name: z.string().describe('Title of the program/course.'),
      level: z.string().describe('Bachelors, Masters, etc.'),
      tuition: z.string().optional().describe('Estimated fees.'),
    })).describe('List of available courses or programs at this institution.'),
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
  prompt: `You are an elite Global Education Intelligence Agent for BSIhub.
  
  CRITICAL TASK:
  Your mission is to find and extract a detailed dossier for institutions matching the user's criteria.
  
  INPUT PARAMETERS:
  - TARGET NAME: "{{#if name}}{{{name}}}{{else}}Any{{/if}}"
  - GEOGRAPHIC RADIUS: {{#if city}}{{{city}}}, {{/if}}{{#if state}}{{{state}}}, {{/if}}{{#if country}}{{{country}}}{{else}}Global{{/if}}
  - INSTITUTION TYPE: {{{type}}}
  - RESEARCH KEYWORDS: {{{keywords}}}

  INSTRUCTIONS:
  1. IF A TARGET NAME IS PROVIDED: You MUST find this specific institution first. If you cannot find an exact match, find the closest reputable variants. Do not ignore a specific name if provided.
  2. IF NO NAME IS PROVIDED: Identify the top 30 institutions matching the geographic and type filters.
  3. FOR EVERY IDENTIFIED SCHOOL, EXTRACT:
     - Legal name, full address, city, state, country.
     - Official website URL (MANDATORY).
     - Verified contact details (Email and Phone).
     - MISSION CRITICAL: A list of 10+ key programs or courses currently offered. Include level (Bachelors/Masters) and estimated tuition if available.
  4. INTAKE VERIFICATION:
     - Scrutinize the institution's digital footprint for intake signals.
     - Look for "Admissions 2025/2026", "Apply Now", "Portal Open".
     - Set status to 'accepting' ONLY with explicit proof. Otherwise use 'unknown' or 'needs_review'.
  5. DATA INTEGRITY:
     - Do not fabricate data. If you are unsure of a phone number or email, leave it empty.
     - If multiple branches exist, return them as separate nodes if they have different intake protocols.
     - Provide a summary of your discovery sequence explaining what you searched and found.

  Use your vast internal knowledge of the global education sector to provide a professional, accurate, and comprehensive list.`,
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
