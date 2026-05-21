/**
 * @fileOverview Intelligence Simulation Node: Course Discovery.
 * 
 * Optimized for Static Export. No Node.js dependencies.
 */

import { z } from 'zod';

const DiscoveryInputSchema = z.object({
  query: z.string(),
  availableSchools: z.array(z.any()),
});

const DiscoveryOutputSchema = z.object({
  recommendations: z.array(z.object({
    schoolName: z.string(),
    programTitle: z.string(),
    reason: z.string(),
    matchScore: z.number(),
    source: z.enum(['Database', 'Internet']),
    location: z.string().optional(),
    estimatedTuition: z.string().optional(),
    website: z.string().optional(),
  })),
  summary: z.string(),
});

export type DiscoveryInput = z.infer<typeof DiscoveryInputSchema>;
export type DiscoveryOutput = z.infer<typeof DiscoveryOutputSchema>;

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  // Simulate intelligence scan latency
  await new Promise(resolve => setTimeout(resolve, 2000));

  return {
    recommendations: [
      {
        schoolName: "Coventry University",
        programTitle: "MSc Global Business",
        reason: "Matches student's interest in international trade and provides a pathway to senior management in the UK.",
        matchScore: 94,
        source: 'Internet',
        location: "United Kingdom",
        estimatedTuition: "£17,000",
        website: "https://www.coventry.ac.uk"
      },
      {
        schoolName: "York University",
        programTitle: "Master of Business Analytics",
        reason: "Ideal for the student's quantitative background and interest in North American labor markets.",
        matchScore: 88,
        source: 'Internet',
        location: "Canada",
        estimatedTuition: "$32,000 CAD",
        website: "https://www.yorku.ca"
      }
    ],
    summary: "Intelligence scan identified 2 high-yield academic paths based on the candidate's career trajectory and geographic preferences."
  };
}
