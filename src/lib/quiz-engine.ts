// Pure adaptive engine — runs client-side. Drives difficulty + weak-concept tracking.
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type Question = {
  id: string;
  concept: string;
  difficulty: Difficulty;
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  misconceptionTag?: string;
};

export type Attempt = {
  questionId: string;
  concept: string;
  difficulty: Difficulty;
  correct: boolean;
  misconceptionTag?: string;
};

export type EngineState = {
  difficulty: Difficulty;
  streakCorrect: number;
  streakWrong: number;
  attempts: Attempt[];
};

export const initialState: EngineState = {
  difficulty: 2,
  streakCorrect: 0,
  streakWrong: 0,
  attempts: [],
};

export function recordAttempt(state: EngineState, attempt: Attempt): EngineState {
  const attempts = [...state.attempts, attempt];
  let { difficulty, streakCorrect, streakWrong } = state;

  if (attempt.correct) {
    streakCorrect += 1;
    streakWrong = 0;
    if (streakCorrect >= 2 && difficulty < 5) {
      difficulty = (difficulty + 1) as Difficulty;
      streakCorrect = 0;
    }
  } else {
    streakWrong += 1;
    streakCorrect = 0;
    if (streakWrong >= 2 && difficulty > 1) {
      difficulty = (difficulty - 1) as Difficulty;
      streakWrong = 0;
    }
  }

  return { difficulty, streakCorrect, streakWrong, attempts };
}

export function weakConcepts(attempts: Attempt[]): { concept: string; wrong: number; total: number }[] {
  const map = new Map<string, { wrong: number; total: number }>();
  for (const a of attempts) {
    const m = map.get(a.concept) ?? { wrong: 0, total: 0 };
    m.total += 1;
    if (!a.correct) m.wrong += 1;
    map.set(a.concept, m);
  }
  return [...map.entries()]
    .map(([concept, v]) => ({ concept, ...v }))
    .sort((a, b) => b.wrong / b.total - a.wrong / a.total);
}

export function accuracy(attempts: Attempt[]): number {
  if (!attempts.length) return 0;
  return Math.round((attempts.filter((a) => a.correct).length / attempts.length) * 100);
}
