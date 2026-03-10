'use server';

/**
 * @fileOverview A multi-format document analysis AI flow.
 *
 * - analyzeBankStatement - Extracts structured data from bank statements, transcripts, or payment receipts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeDocumentInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A photo, scan, or data URI of a document (PDF, Word, or Image). Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  documentType: z.enum(['bank_statement', 'academic_transcript', 'payment_receipt', 'identity_document']).optional(),
});
export type AnalyzeDocumentInput = z.infer<typeof AnalyzeDocumentInputSchema>;

const AnalyzeDocumentOutputSchema = z.object({
  extractedData: z.record(z.any()).describe('Key-value pairs of extracted information.'),
  summary: z.string().describe('A brief intelligence summary of the document.'),
  confidence: z.number().min(0).max(1).describe('Confidence score of the extraction.'),
  accountDetails: z.object({
    accountName: z.string().optional(),
    accountNumber: z.string().optional(),
    closingBalance: z.number().optional(),
    currency: z.string().optional(),
  }).optional(),
  transactions: z.array(z.object({
    date: z.string(),
    description: z.string(),
    amount: z.number(),
    type: z.enum(['credit', 'debit']),
  })).optional(),
});
export type AnalyzeDocumentOutput = z.infer<typeof AnalyzeDocumentOutputSchema>;

export async function analyzeBankStatement(input: AnalyzeDocumentInput): Promise<AnalyzeDocumentOutput> {
  return analyzeDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeDocumentPrompt',
  input: { schema: AnalyzeDocumentInputSchema },
  output: { schema: AnalyzeDocumentOutputSchema },
  prompt: `You are an expert intelligence scanner for a study-abroad agency.
Analyze the provided document (which could be a PDF scan, a Word doc image, or a bank statement) and extract all relevant structured data.

If it's a Bank Statement:
- Extract closing balance, currency, and transaction history.

If it's an Academic Transcript:
- Extract GPA, student name, and institution.

If it's a Payment Receipt:
- Extract amount paid, date, and reference.

Document: {{media url=documentDataUri}}`,
});

const analyzeDocumentFlow = ai.defineFlow(
  {
    name: 'analyzeDocumentFlow',
    inputSchema: AnalyzeDocumentInputSchema,
    outputSchema: AnalyzeDocumentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) throw new Error('Intelligence Node failed to parse document.');
    return output;
  }
);
