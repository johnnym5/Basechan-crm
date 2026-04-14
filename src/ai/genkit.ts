import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * BSIhub Intelligence Core
 * Powers the automatic course matching and discovery tools.
 */
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash', // Stabilized model identifier
});
