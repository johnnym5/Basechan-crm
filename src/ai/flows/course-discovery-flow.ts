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
  _input: DiscoveryInput
): Promise<DiscoveryOutput> {
  throw new Error("AI course discovery is not configured for static hosting.");
}
