'use server';

import { epochEndPredictor } from '@/ai/flows/epochEndPredictor';

export async function checkEpochEndAction(history: number[], currentCount: number) {
  try {
    const result = await epochEndPredictor({
      history,
      currentCount,
    });
    return { success: true, data: result };
  } catch (error) {
    console.error('AI action failed:', error);
    return { success: false, error: 'Failed to get prediction from AI.' };
  }
}
