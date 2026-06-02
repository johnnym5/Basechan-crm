import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * basechan crm Intelligence Core
 * Configured with Google AI (Gemini) for institutional discovery and audit.
 */
export const ai = genkit({
  plugins: [googleAI()],
});
