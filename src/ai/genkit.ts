import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * BSIhub Intelligence Core
 * Powers the automatic course matching and global discovery tools.
 * Using stabilized model identifier for Genkit 1.x API.
 */
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-1.5-flash', 
});
