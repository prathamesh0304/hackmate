import type { GameQuestion, GradingResponse } from '../types';

async function request(path: string, body: unknown) {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!response.ok) throw new Error('AI evaluator unavailable');
  return response.json();
}

export async function evaluateAction(mode: 'defense' | 'attack', question: GameQuestion, userAnswer: string | string[]): Promise<GradingResponse> {
  try {
    return await request('/api/evaluate', { mode, question, userAnswer });
  } catch {
    return {
      score: 0,
      ungraded: true,
      isAcceptable: false,
      feedback: 'Practice mode: response recorded for this step, but not graded. The optional AI evaluator is not configured or available.',
      consequences: { healthChange: 0, resourceChange: 0, narrative: 'Practice step reviewed without AI assessment.' }
    };
  }
}

export async function askQuestionDoubt(questionText: string, userQuery: string): Promise<string> {
  try {
    const result = await request('/api/mentor', { questionText, userQuery });
    return result.text || 'No response available.';
  } catch {
    return 'The AI mentor is optional and is not available in local practice mode.';
  }
}
