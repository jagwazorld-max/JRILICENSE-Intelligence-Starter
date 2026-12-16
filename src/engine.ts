export type Shape = "circle" | "triangle" | "square" | "diamond" | "hexagon";
export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type TestMode = "fixed" | "adaptive";

export interface Puzzle {
  id: string;
  difficulty: Difficulty;
  sequence: Shape[];
  choices: Shape[];
  answer: Shape;
  explanation: string;
}

export interface ResponseRecord {
  correct: boolean;
  elapsedMs: number;
  difficulty: Difficulty;
}

const SHAPES: Shape[] = ["circle", "triangle", "square", "diamond", "hexagon"];
const RULES: Record<Difficulty, { step: number; visible: number; description: string }> = {
  1: { step: 1, visible: 3, description: "Move one step forward through the five-shape cycle." },
  2: { step: 2, visible: 3, description: "Move two positions forward through the shape cycle." },
  3: { step: 1, visible: 4, description: "Continue the cycle, wrapping back to its beginning when needed." },
  4: { step: 2, visible: 4, description: "Track the two-position jump and wrap around the cycle." },
  5: { step: 3, visible: 5, description: "Follow the larger jump through the repeating shape cycle." }
};

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function makeSequencePuzzle(difficulty: Difficulty, seed = Date.now()): Puzzle {
  const rule = RULES[difficulty];
  const random = seededRandom(seed);
  const start = Math.floor(random() * SHAPES.length);
  const sequence = Array.from({ length: rule.visible }, (_, index) =>
    SHAPES[(start + index * rule.step) % SHAPES.length]
  );
  const answer = SHAPES[(start + rule.visible * rule.step) % SHAPES.length];
  const distractors = shuffle(SHAPES.filter((shape) => shape !== answer), random).slice(0, 3);
  const choices = shuffle([answer, ...distractors], random);

  return {
    id: `sequence-${difficulty}-${seed >>> 0}`,
    difficulty,
    sequence,
    choices,
    answer,
    explanation: `${rule.description} The missing shape is ${answer}.`
  };
}

export function nextAdaptiveDifficulty(
  current: Difficulty,
  recentResults: boolean[]
): Difficulty {
  const lastThree = recentResults.slice(-3);
  const lastTwo = recentResults.slice(-2);

  if (lastThree.length === 3 && lastThree.every(Boolean)) {
    return Math.min(5, current + 1) as Difficulty;
  }
  if (lastTwo.length === 2 && lastTwo.every((value) => !value)) {
    return Math.max(1, current - 1) as Difficulty;
  }
  return current;
}

export function calculateSummary(records: ResponseRecord[]) {
  const correct = records.filter((record) => record.correct).length;
  const total = records.length;
  const averageTime = total
    ? Math.round(records.reduce((sum, record) => sum + record.elapsedMs, 0) / total / 1000)
    : 0;

  return {
    correct,
    total,
    accuracy: total ? Math.round((correct / total) * 100) : 0,
    averageTimeSeconds: averageTime
  };
}
