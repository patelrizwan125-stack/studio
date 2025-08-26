import { z } from 'zod';
import { ai } from '../genkit';

export const epochEndPredictor = ai.defineFlow(
  {
    name: 'epochEndPredictor',
    inputSchema: z.object({
      history: z.array(z.number()),
      currentCount: z.number(),
    }),
    outputSchema: z.object({
      isEpochEnd: z.boolean(),
      reason: z.string(),
    }),
  },
  async ({ history, currentCount }) => {
    const prompt = `You are an AI that determines if a "tally counter" has reached the end of an "epoch". An epoch end is a significant milestone.
    Analyze the current count and its history.
    Current count: ${currentCount}
    History of counts (most recent last): ${history.slice(-10).join(', ')}

    Consider these factors for an epoch end:
    - Reaching a psychologically round number (e.g., 10, 50, 100, 500, 1000).
    - Reaching a mathematically significant number (e.g., a prime number > 50, a power of 2 > 32, a perfect square > 81).
    - A sudden stop after a period of rapid counting.

    Based on the data, is the current count of ${currentCount} an epoch end?
    Respond in JSON format with two keys: "isEpochEnd" (boolean) and "reason" (a short, encouraging, and slightly playful explanation for the user).
    For example: {"isEpochEnd": true, "reason": "You've hit 100! A fantastic milestone. Time for a celebratory snack?"}
    or {"isEpochEnd": false, "reason": "Keep up the great work! The next big number is just around the corner."}
    `;

    const llmResponse = await ai.generate({
      prompt,
      output: {
        format: 'json',
        schema: z.object({
            isEpochEnd: z.boolean(),
            reason: z.string(),
        })
      },
    });

    const output = llmResponse.output;
    if (!output) {
      return {
        isEpochEnd: false,
        reason: "I'm a bit fuzzy right now. Could you try checking again in a moment?"
      };
    }

    return output;
  }
);