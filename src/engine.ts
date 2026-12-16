export type Shape = "circle" | "triangle" | "square" | "diamond" | "hexagon";
export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type TestMode = "fixed" | "adaptive";
export type PuzzleFamily = "sequence" | "matrix" | "spatial" | "working-memory" | "numerical" | "deductive";

interface BasePuzzle {
  id: string;
  family: PuzzleFamily;
  difficulty: Difficulty;
  choices: Shape[];
  answer: Shape;
  explanation: string;
}

export interface SequencePuzzle extends BasePuzzle {
  family: "sequence";
  sequence: Shape[];
}

export interface SpatialPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "spatial";
  target: "triangle";
  rotation: 90 | 180 | 270;
  choices: number[];
  answer: number;
}

export interface MatrixPuzzle extends BasePuzzle {
  family: "matrix";
  /** Nine cells in row-major order. The final cell is null and must be solved. */
  cells: (Shape | null)[];
  rule: string;
}

export interface NumericalPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "numerical";
  sequence: number[];
  choices: number[];
  answer: number;
  rule: string;
}

export interface DeductivePuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "deductive";
  prompt: string;
  question: string;
  choices: string[];
  answer: string;
  rule: string;
}

export interface WorkingMemoryPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "working-memory";
  sequence: Shape[];
  choices: Shape[][];
  answer: Shape[];
}

export type Puzzle = SequencePuzzle | MatrixPuzzle | SpatialPuzzle | WorkingMemoryPuzzle | NumericalPuzzle | DeductivePuzzle;

export interface ResponseRecord {
  correct: boolean;
  elapsedMs: number;
  difficulty: Difficulty;
  family: PuzzleFamily;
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

function makeChoices(answer: Shape, random: () => number): Shape[] {
  const distractors = shuffle(SHAPES.filter((shape) => shape !== answer), random).slice(0, 3);
  return shuffle([answer, ...distractors], random);
}

export function makeSequencePuzzle(difficulty: Difficulty, seed = Date.now()): SequencePuzzle {
  const rule = RULES[difficulty];
  const random = seededRandom(seed);
  const start = Math.floor(random() * SHAPES.length);
  const sequence = Array.from({ length: rule.visible }, (_, index) =>
    SHAPES[(start + index * rule.step) % SHAPES.length]
  );
  const answer = SHAPES[(start + rule.visible * rule.step) % SHAPES.length];

  return {
    id: `sequence-${difficulty}-${seed >>> 0}`,
    family: "sequence",
    difficulty,
    sequence,
    choices: makeChoices(answer, random),
    answer,
    explanation: `${rule.description} The missing shape is ${answer}.`
  };
}

/**
 * Generates a 3×3 matrix. Each move right and each move down follows a
 * consistent modular shape transformation. Difficulty changes both steps.
 */
export function makeMatrixPuzzle(difficulty: Difficulty, seed = Date.now()): MatrixPuzzle {
  const random = seededRandom(seed);
  const start = Math.floor(random() * SHAPES.length);
  const rowStep = difficulty >= 4 ? 2 : 1;
  const columnStep = difficulty >= 3 ? 2 : 1;
  const cells: (Shape | null)[] = [];

  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const isMissing = row === 2 && column === 2;
      const shape = SHAPES[(start + row * rowStep + column * columnStep) % SHAPES.length];
      cells.push(isMissing ? null : shape);
    }
  }

  const answer = SHAPES[(start + 2 * rowStep + 2 * columnStep) % SHAPES.length];
  const rowDescription = rowStep === 1 ? "one shape forward" : "two shapes forward";
  const columnDescription = columnStep === 1 ? "one shape forward" : "two shapes forward";
  const rule = `Moving right advances ${columnDescription}; moving down advances ${rowDescription}. Continue both rules into the final cell.`;

  return {
    id: `matrix-${difficulty}-${seed >>> 0}`,
    family: "matrix",
    difficulty,
    cells,
    choices: makeChoices(answer, random),
    answer,
    rule,
    explanation: `${rule} The missing shape is ${answer}.`
  };
}

/** Generates a true mental-rotation item with four orientation choices. */
export function makeSpatialPuzzle(difficulty: Difficulty, seed = Date.now()): SpatialPuzzle {
  const random = seededRandom(seed);
  const rotations = [0, 90, 180, 270];
  const rotation = ([90, 180, 270] as const)[Math.floor(random() * 3)];
  return {
    id: "spatial-" + difficulty + "-" + (seed >>> 0),
    family: "spatial", difficulty, target: "triangle", rotation,
    choices: shuffle(rotations, random), answer: rotation,
    explanation: "Rotate the reference triangle " + rotation + " degrees clockwise. The correct orientation is " + rotation + " degrees."
  };
}

/** Generates number patterns with arithmetic, geometric, and alternating rules. */
export function makeNumericalPuzzle(difficulty: Difficulty, seed = Date.now()): NumericalPuzzle {
  const random = seededRandom(seed);
  const start = 3 + Math.floor(random() * 9);
  let sequence: number[] = [];
  let answer = 0;
  let rule = "";

  if (difficulty <= 2) {
    const step = difficulty === 1 ? 2 + Math.floor(random() * 3) : 4 + Math.floor(random() * 5);
    sequence = Array.from({ length: 5 }, (_, index) => start + index * step);
    answer = start + 5 * step;
    rule = "Add the same number at every step.";
  } else if (difficulty <= 4) {
    const factor = difficulty === 3 ? 2 : 3;
    const base = 2 + Math.floor(random() * 4);
    sequence = Array.from({ length: 5 }, (_, index) => base * factor ** index);
    answer = base * factor ** 5;
    rule = `Multiply by ${factor} at every step.`;
  } else {
    const add = 2 + Math.floor(random() * 3);
    let value = start;
    sequence = [value];
    for (let index = 0; index < 4; index += 1) {
      value = index % 2 === 0 ? value + add : value * 2;
      sequence.push(value);
    }
    // Four transitions end on multiplication, so the next operation is addition.
    answer = sequence[4] + add;
    rule = `Alternate adding ${add}, then multiplying by 2.`;
  }

  const candidates = new Set<number>([answer]);
  const offsets = shuffle([-5, -3, -2, -1, 1, 2, 3, 5, 7, 10], random);
  for (const offset of offsets) {
    if (candidates.size >= 4) break;
    const candidate = answer + offset * Math.max(1, difficulty);
    if (candidate >= 0) candidates.add(candidate);
  }
  while (candidates.size < 4) candidates.add(answer + candidates.size + 11);
  return {
    id: `numerical-${difficulty}-${seed >>> 0}`,
    family: "numerical",
    difficulty,
    sequence,
    choices: shuffle([...candidates], random),
    answer,
    rule,
    explanation: `${rule} The next number is ${answer}.`
  };
}


/** Generates short, rule-based deduction questions with one logically necessary answer. */
export function makeDeductivePuzzle(difficulty: Difficulty, seed = Date.now()): DeductivePuzzle {
  const random = seededRandom(seed);
  const sets = [
    { a: "Lumas", b: "Neris", c: "Tovens" },
    { a: "Ardens", b: "Belors", c: "Cavins" },
    { a: "Mivens", b: "Orlaks", c: "Praxes" },
    { a: "Rellins", b: "Sovars", c: "Tremas" },
    { a: "Drelks", b: "Farnis", c: "Gorals" }
  ];
  const names = sets[Math.floor(random() * sets.length)];
  const variants = [
    { prompt: `Every ${names.a} is a ${names.b}. Every ${names.b} is a ${names.c}.`, question: "Which conclusion must be true?", answer: `Every ${names.a} is a ${names.c}.`, wrong: [`Every ${names.c} is a ${names.a}.`, `No ${names.a} is a ${names.c}.`, `Some ${names.b} are not ${names.c}.`], rule: "If all A are B and all B are C, then all A must be C." },
    { prompt: `No ${names.a} are ${names.b}. All ${names.c} are ${names.a}.`, question: `What must be true about ${names.c} and ${names.b}?`, answer: `No ${names.c} are ${names.b}.`, wrong: [`All ${names.b} are ${names.c}.`, `Some ${names.c} must be ${names.b}.`, `All ${names.a} are ${names.c}.`], rule: "If C is entirely inside A, and A never overlaps B, C cannot overlap B." },
    { prompt: `If a device is in ${names.a} mode, its indicator is blue. The indicator is not blue.`, question: "What follows logically?", answer: `The device is not in ${names.a} mode.`, wrong: [`The device is definitely switched off.`, `The device must be in ${names.b} mode.`, "The indicator is always red."], rule: "Modus tollens: if P implies Q, and Q is false, P must be false." },
    { prompt: "If the archive is locked, a key is required. A key is not required.", question: "Which conclusion follows?", answer: "The archive is not locked.", wrong: ["The archive has been destroyed.", "A key is missing.", "The archive is open to everyone."], rule: "If P implies Q, then not Q implies not P (modus tollens)." },
    { prompt: `Some ${names.a} are ${names.b}. All ${names.b} are ${names.c}.`, question: "Which statement must be true?", answer: `Some ${names.a} are ${names.c}.`, wrong: [`All ${names.a} are ${names.c}.`, `No ${names.a} are ${names.c}.`, `All ${names.c} are ${names.a}.`], rule: "The members known to be both A and B must also be C because every B is C." }
  ];
  const item = variants[(difficulty - 1 + Math.floor(random() * difficulty)) % variants.length];
  return { id: `deductive-${difficulty}-${seed >>> 0}`, family: "deductive", difficulty, prompt: item.prompt, question: item.question, choices: shuffle([item.answer, ...item.wrong], random), answer: item.answer, rule: item.rule, explanation: `${item.rule} ${item.answer}` };
}

/** Builds a recall task with four distinct symbol sequences. */
export function makeWorkingMemoryPuzzle(difficulty: Difficulty, seed = Date.now()): WorkingMemoryPuzzle {
  const random = seededRandom(seed);
  const length = Math.min(8, 3 + difficulty);
  const sequence = Array.from({ length }, () => SHAPES[Math.floor(random() * SHAPES.length)]);
  const options: Shape[][] = [sequence];
  while (options.length < 4) {
    const candidate = [...sequence];
    const changes = Math.min(candidate.length, 1 + Math.floor(random() * Math.min(3, difficulty)));
    const changed = new Set<number>();
    while (changed.size < changes) changed.add(Math.floor(random() * candidate.length));
    for (const index of changed) {
      const alternatives = SHAPES.filter((shape) => shape !== candidate[index]);
      candidate[index] = alternatives[Math.floor(random() * alternatives.length)];
    }
    if (!options.some((option) => option.join("|") === candidate.join("|"))) options.push(candidate);
  }
  return {
    id: "memory-" + difficulty + "-" + (seed >>> 0),
    family: "working-memory", difficulty, sequence,
    choices: shuffle(options, random), answer: sequence,
    explanation: "Recall the symbols in their original order. The correct sequence contains " + sequence.length + " symbols."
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
