import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * BSIhub Genkit Intelligence Core
 * Powers the automatic course matching and discovery tools.
 */
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash', // Correct provider-prefixed identifier for Genkit 1.x
});
