export interface SchoolDiscoveryInput {
  name?: string;
  city?: string;
  country?: string;
  type: string;
  keywords?: string;
}

export interface SchoolDiscoveryOutput {
  schools: Array<{
    name: string;
    city: string;
    country: string;
    website: string;
    type: string;
    description: string;
    intakeStatus: "accepting" | "not_accepting" | "unknown" | "needs_review";
    programmes: Array<{
      name: string;
      level: string;
      tuition: string;
    }>;
    tags: string[];
  }>;
  summary: string;
}

export async function discoverSchools(
  input: SchoolDiscoveryInput
): Promise<SchoolDiscoveryOutput> {
  return {
    schools: [],
    summary: `School discovery is disabled in the current static hosting build for ${input.type}.`,
  };
}
