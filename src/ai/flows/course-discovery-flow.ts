export interface DiscoveryInput {
  query: string;
  availableSchools: unknown[];
}

export interface DiscoveryOutput {
  recommendations: Array<{
    title: string;
    university: string;
    reason: string;
    tuition: string;
  }>;
  summary: string;
}

export async function discoverCourses(
  input: DiscoveryInput
): Promise<DiscoveryOutput> {
  return {
    recommendations: [],
    summary: `Course discovery is disabled in the current static hosting build for "${input.query}".`,
  };
}
