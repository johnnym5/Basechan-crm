export interface TranscriptAnalysisInput {
  documentDataUri: string;
}

export interface TranscriptAnalysisOutput {
  studentName: string;
  institution: string;
  degreeTitle: string;
  cgpa: number;
  maxCgpa: number;
  graduationYear: number;
  summary: string;
}

export async function analyzeTranscript(
  _input: TranscriptAnalysisInput
): Promise<TranscriptAnalysisOutput> {
  return {
    studentName: "Unavailable in static mode",
    institution: "Unavailable in static mode",
    degreeTitle: "Unavailable in static mode",
    cgpa: 0,
    maxCgpa: 0,
    graduationYear: 0,
    summary: "Transcript analysis is disabled in the current static hosting build.",
  };
}
