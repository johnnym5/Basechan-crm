/**
 * @fileOverview Intelligence Node: Transcript Audit (DEACTIVATED)
 */

export type TranscriptAnalysisInput = {
  documentDataUri: string;
};

export type TranscriptAnalysisOutput = {
  studentName: string;
  institution: string;
  degreeTitle: string;
  cgpa: number;
  maxCgpa: number;
  graduationYear: number;
  summary: string;
};

export async function analyzeTranscript(input: TranscriptAnalysisInput): Promise<TranscriptAnalysisOutput> {
  return {
    studentName: "Unknown",
    institution: "Unknown",
    degreeTitle: "Unknown",
    cgpa: 0,
    maxCgpa: 0,
    graduationYear: 0,
    summary: "Vision Audit is deactivated in static mode."
  };
}
