
'use server';

/**
 * @fileOverview A bank statement analysis AI flow.
 *
 * - analyzeBankStatement - Extracts balance and transaction history from a statement image/PDF data URI.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeBankStatementInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A photo or scan of a bank statement, as a data URI that must include a MIME type and use Base64 encoding."
    ),
});
export type AnalyzeBankStatementInput = z.infer<typeof AnalyzeBankStatementInputSchema>;

const AnalyzeBankStatementOutputSchema = z.object({
  accountDetails: z.object({
    accountName: z.string().describe('The name on the bank account.'),
    accountNumber: z.string().describe('The account number.'),
    closingBalance: z.number().describe('The final balance shown on the statement.'),
    currency: z.string().describe('The currency of the account (e.g., GBP, NGN).'),
  }),
  transactions: z.array(z.object({
    date: z.string().describe('Date of the transaction.'),
    description: z.string().describe('Description of the transaction.'),
    amount: z.number().describe('Amount of the transaction.'),
    type: z.enum(['credit', 'debit']).describe('Whether it was a deposit or withdrawal.'),
  })).describe('A list of recent transactions found on the statement.'),
  summary: z.string().describe('A brief summary of the account health for proof of funds.'),
});
export type AnalyzeBankStatementOutput = z.infer<typeof AnalyzeBankStatementOutputSchema>;

export async function analyzeBankStatement(input: AnalyzeBankStatementInput): Promise<AnalyzeBankStatementOutput> {
  return analyzeBankStatementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeBankStatementPrompt',
  input: { schema: AnalyzeBankStatementInputSchema },
  output: { schema: AnalyzeBankStatementOutputSchema },
  prompt: `You are an expert financial auditor for a study-abroad agency.
Your task is to analyze the provided bank statement image or scan and extract the relevant details required for a Proof of Funds (POF) check.

You must identify:
1. The account holder's name.
2. The account number.
3. The closing balance.
4. The currency.
5. A list of recent transactions.

If the image is blurry or information is missing, do your best to extract what is visible.

Statement: {{media url=documentDataUri}}`,
});

const analyzeBankStatementFlow = ai.defineFlow(
  {
    name: 'analyzeBankStatementFlow',
    inputSchema: AnalyzeBankStatementInputSchema,
    outputSchema: AnalyzeBankStatementOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) throw new Error('AI failed to analyze the statement.');
    return output;
  }
);
