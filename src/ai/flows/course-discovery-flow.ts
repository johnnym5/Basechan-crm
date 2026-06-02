/**
 * @fileOverview Intelligence Node: Course Discovery (DEACTIVATED)
 */

export type DiscoveryInput = {
  query: string;
  availableSchools: any[];
};

export type DiscoveryOutput = {
  recommendations: any[];
  summary: string;
};

export async function discoverCourses(input: DiscoveryInput): Promise<DiscoveryOutput> {
  return {
    recommendations: [],
    summary: "AI Discovery is currently deactivated for this terminal session (Static Export Mode)."
  };
}
