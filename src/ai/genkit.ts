import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * basechan crm Intelligence Core
 * Configured with Gemini 1.5 Flash for high-velocity Profile analysis.
 */
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash',
});
