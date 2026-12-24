export type Shape = "circle" | "triangle" | "square" | "diamond" | "hexagon";
export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type TestMode = "fixed" | "adaptive";
export type PuzzleFamily = "sequence" | "matrix" | "spatial" | "working-memory" | "numerical" | "deductive" | "verbal" | "abstract" | "processing-speed" | "attention" | "social-emotional" | "creative" | "metacognitive" | "scientific-research" | "decision" | "systems";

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



export interface AbstractPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
 family: "abstract"; prompt: string; sequence: string[]; choices: string[]; answer: string; rule: string;
 patternType: "shape-cycle" | "quantity" | "alternation" | "step-cycle" | "dual-rule";
}

export interface VerbalPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "verbal";
  prompt: string;
  question: string;
  choices: string[];
  answer: string;
  skill: "vocabulary" | "antonym" | "analogy" | "relationship" | "comprehension";
}

export interface WorkingMemoryPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "working-memory";
  sequence: Shape[];
  choices: Shape[][];
  answer: Shape[];
}


export interface ProcessingSpeedPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "processing-speed";
  taskType: "target-scan" | "same-different" | "symbol-count" | "odd-one-out" | "rapid-match";
  prompt: string;
  stimulus: string[];
  choices: string[];
  answer: string;
  rule: string;
}


export interface AttentionPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "attention";
  taskType: "selective-search" | "sustained-vigilance" | "divided-attention" | "visual-tracking" | "distraction-control";
  prompt: string;
  stimulus: string[];
  choices: string[];
  answer: string;
  rule: string;
}


export interface SocialEmotionalPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "social-emotional";
  taskType: "emotion-recognition" | "perspective-taking" | "social-reasoning" | "conflict-resolution" | "social-cues";
  scenario: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
}


export interface CreativePuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "creative";
  taskType: "divergent-thinking" | "flexible-thinking" | "originality" | "constraint-design" | "conceptual-association";
  brief: string;
  prompt: string;
  choices: string[];
  answer: string;
  explanation: string;
}


export interface MetacognitivePuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "metacognitive";
  taskType: "self-monitoring" | "strategy-selection" | "error-detection" | "confidence-calibration" | "learning-adaptation";
  brief: string;
  prompt: string;
  choices: string[];
  answer: string;
  explanation: string;
}


export interface ScientificResearchPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "scientific-research";
  taskType: "scientific-reasoning" | "hypothesis-formation" | "experimental-design" | "statistical-interpretation" | "evidence-evaluation";
  scenario: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
}


export interface DecisionPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "decision";
  taskType: "risk-assessment" | "strategic-planning" | "resource-allocation" | "trade-off-analysis" | "probability-decision";
  scenario: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
}

export interface SystemsPuzzle extends Omit<BasePuzzle, "choices" | "answer"> {
  family: "systems";
  taskType: "systems-thinking" | "causal-analysis" | "feedback-loops" | "bottleneck-analysis" | "dependency-analysis";
  scenario: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
}

export type Puzzle = SystemsPuzzle | DecisionPuzzle | ScientificResearchPuzzle | MetacognitivePuzzle | CreativePuzzle | SocialEmotionalPuzzle | AttentionPuzzle | ProcessingSpeedPuzzle | SequencePuzzle | MatrixPuzzle | SpatialPuzzle | WorkingMemoryPuzzle | NumericalPuzzle | DeductivePuzzle | VerbalPuzzle | AbstractPuzzle;

export interface ResponseRecord {
  correct: boolean;
  elapsedMs: number;
  difficulty: Difficulty;
  family: PuzzleFamily;
  /** Optional self-rated confidence band: 1=25%, 2=50%, 3=75%, 4=100%. */
  confidenceLevel?: 1 | 2 | 3 | 4;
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



/** Generates quick visual-search and comparison tasks for processing-speed practice. */
export function makeProcessingSpeedPuzzle(difficulty: Difficulty, seed = Date.now()): ProcessingSpeedPuzzle {
  const random = seededRandom(seed);
  const symbols = ["●", "▲", "■", "◆", "⬟", "✚"];
  const taskType: ProcessingSpeedPuzzle["taskType"] =
    difficulty === 1 ? "target-scan" :
    difficulty === 2 ? "same-different" :
    difficulty === 3 ? "symbol-count" :
    difficulty === 4 ? "odd-one-out" : "rapid-match";
  let prompt = "";
  let stimulus: string[] = [];
  let answer = "";
  let wrong: string[] = [];
  let rule = "";

  if (taskType === "target-scan") {
    const target = symbols[Math.floor(random() * 4)];
    stimulus = Array.from({ length: 9 }, () => symbols[Math.floor(random() * 4)]);
    const position = Math.floor(random() * stimulus.length);
    stimulus[position] = target;
    answer = "Present";
    prompt = `Scan the symbol field. Is the target ${target} present?`;
    wrong = ["Absent", "Cannot tell", "Two targets"];
    rule = "The target appears in the field. Locate it as quickly and accurately as possible.";
  } else if (taskType === "same-different") {
    const left = Array.from({ length: 5 }, () => symbols[Math.floor(random() * 4)]);
    const right = [...left];
    const same = random() > 0.5;
    if (!same) {
      const index = Math.floor(random() * right.length);
      right[index] = symbols[(symbols.indexOf(right[index]) + 1) % symbols.length];
    }
    stimulus = [...left, "│", ...right];
    answer = same ? "Same" : "Different";
    prompt = "Compare the two symbol strings. Are they identical in the same order?";
    wrong = [same ? "Different" : "Same", "Only the first three match", "Cannot tell"];
    rule = same ? "Every symbol matches in the same position." : "At least one position contains a different symbol.";
  } else if (taskType === "symbol-count") {
    const target = symbols[Math.floor(random() * 4)];
    stimulus = Array.from({ length: 12 + difficulty * 2 }, () => { const alternatives = symbols.filter((symbol) => symbol !== target); return alternatives[Math.floor(random() * alternatives.length)]; });
    const count = 2 + Math.floor(random() * 5);
    const positions = new Set<number>();
    while (positions.size < count) positions.add(Math.floor(random() * stimulus.length));
    for (const position of positions) stimulus[position] = target;
    answer = String(count);
    prompt = `Count how many times ${target} appears in the field.`;
    wrong = [String(Math.max(0, count - 1)), String(count + 1), String(count + 2)];
    rule = `The target symbol appears ${count} times.`;
  } else if (taskType === "odd-one-out") {
    const common = symbols[Math.floor(random() * 4)];
    const odd = symbols[4 + Math.floor(random() * 2)];
    stimulus = Array.from({ length: 8 }, () => common);
    const index = Math.floor(random() * stimulus.length);
    stimulus[index] = odd;
    answer = String(index + 1);
    prompt = "One symbol differs from all the others. Select its position, counting from the left.";
    wrong = Array.from(new Set([String((index + 1) % 8 + 1), String((index + 3) % 8 + 1), String((index + 5) % 8 + 1)]));
    rule = `Position ${index + 1} contains the only different symbol.`;
  } else {
    const target = symbols[Math.floor(random() * 4)];
    const matches = random() > 0.5;
    const comparison = matches ? target : symbols[(symbols.indexOf(target) + 1) % symbols.length];
    stimulus = [target, "→", comparison];
    answer = matches ? "Match" : "No match";
    prompt = "Compare the two highlighted symbols. Do they match exactly?";
    wrong = [matches ? "No match" : "Match", "Mirror match", "Not enough information"];
    rule = matches ? "Both symbols are identical." : "The symbols are different.";
  }
  const choices = shuffle([...new Set([answer, ...wrong])].slice(0, 4), random);
  while (choices.length < 4) choices.push(`Option ${choices.length + 1}`);
  return {
    id: `processing-speed-${difficulty}-${seed >>> 0}`,
    family: "processing-speed", difficulty, taskType, prompt, stimulus, choices, answer, rule,
    explanation: `${rule} Correct response: ${answer}.`
  };
}




/**
 * Scenario-based creative-reasoning practice. Items reward ideas that meet
 * explicit constraints; multiple-choice results are not a complete measure
 * of a person's open-ended creative ability.
 */
export function makeCreativePuzzle(difficulty: Difficulty, seed = Date.now()): CreativePuzzle {
  const random = seededRandom(seed);
  type CreativeItem = Omit<CreativePuzzle, "id" | "family" | "difficulty" | "choices"> & { distractors: string[] };
  const banks: Record<Difficulty, CreativeItem[]> = {
    1: [
      {
        taskType: "divergent-thinking",
        brief: "A clean cardboard tube is left over after a craft activity.",
        prompt: "Which set gives the widest variety of practical, clearly different uses for the tube?",
        answer: "A cable organiser, a seedling starter, and a drawer divider.",
        distractors: [
          "A cable organiser, a shorter cable organiser, and a decorated cable organiser.",
          "A seedling pot, a flower pot, and a small planter.",
          "A tube to paint, a tube to stare at, and a tube to throw away."
        ],
        explanation: "The strongest set combines distinct, feasible uses rather than repeating one use or listing impractical actions."
      },
      {
        taskType: "divergent-thinking",
        brief: "A sturdy empty glass jar is available for a simple home project.",
        prompt: "Which set explores the broadest range of useful purposes?",
        answer: "A desk-supply holder, a small plant container, and a dry-food storage jar.",
        distractors: [
          "A pencil jar, a pen jar, and a marker jar.",
          "A jar painted blue, a jar painted green, and a jar painted yellow.",
          "A container for water, a container for juice, and a container for other drinks."
        ],
        explanation: "These ideas use the same object in different practical contexts: organising, growing and storing."
      }
    ],
    2: [
      {
        taskType: "flexible-thinking",
        brief: "You planned to guide visitors to an outdoor event with chalk arrows. Rain starts, and marking the pavement is no longer possible.",
        prompt: "Which adjustment keeps visitors moving safely without relying on pavement markings?",
        answer: "Use hand-held reusable direction boards and place helpers at the key turns.",
        distractors: [
          "Keep drawing the chalk arrows and hope the rain stops.",
          "Remove all directions and ask visitors to find the venue themselves.",
          "Move the event immediately without informing the visitors."
        ],
        explanation: "The plan changes its method while preserving the original goal: clear, safe wayfinding."
      },
      {
        taskType: "flexible-thinking",
        brief: "Your group planned to brainstorm by writing ideas on a wall, but the room rules do not allow marks or sticky notes on the walls.",
        prompt: "Which change preserves the group's ability to collect and organise ideas?",
        answer: "Use separate sheets on tables, then group the sheets by theme.",
        distractors: [
          "Stop collecting ideas because the wall is unavailable.",
          "Write directly on the wall in smaller letters.",
          "Ask one person to remember every idea without recording anything."
        ],
        explanation: "Moving the activity to table sheets changes the method but keeps ideas visible and easy to organise."
      }
    ],
    3: [
      {
        taskType: "originality",
        brief: "A club needs a removable table sign. You have one folded card and a length of string. You cannot use tape, glue or a permanent fixture.",
        prompt: "Which idea is both distinctive and workable under these conditions?",
        answer: "Fold the card into a standing tent sign and use a loose string loop as a removable table-edge tether.",
        distractors: [
          "Glue the card permanently to the table.",
          "Write the club name on the floor and leave the card unused.",
          "Tie the card tightly around a fixed object that cannot move with the table."
        ],
        explanation: "The answer combines two available materials in a reversible design that remains easy to reposition."
      },
      {
        taskType: "originality",
        brief: "A reading group wants a bookmark that can also mark the exact paragraph where a reader paused. Only one strip of paper is available.",
        prompt: "Which solution adds a useful extra function without needing another material?",
        answer: "Fold one end into a small page-edge clip and leave a narrow pointer extending toward the paragraph.",
        distractors: [
          "Use the strip only as a flat bookmark at the top of the book.",
          "Tear the strip into pieces and discard the smallest pieces.",
          "Write a long note on the strip but do not attach it to the page."
        ],
        explanation: "The folded clip holds the page while the pointer adds a second, specific locating function."
      }
    ],
    4: [
      {
        taskType: "constraint-design",
        brief: "You must make a small stand for a paper menu using exactly one sheet of paper. No cutting, tape, glue or extra objects are allowed.",
        prompt: "Which design best satisfies every constraint and can support the menu upright?",
        answer: "Fold the sheet into a broad triangular support with a small front lip for the menu.",
        distractors: [
          "Roll the sheet into a loose tube and balance the menu against it.",
          "Lay the sheet flat and place the menu on top.",
          "Crumple the sheet into a ball and rest the menu on the highest point."
        ],
        explanation: "A folded triangular support creates a stable base, while the front lip helps prevent the menu from sliding."
      },
      {
        taskType: "constraint-design",
        brief: "A lightweight paper model must stand on its own. You may fold one sheet only; you may not tear it, cut it or attach anything.",
        prompt: "Which approach best meets the requirements?",
        answer: "Use repeated folds to create a wide, self-supporting base and a balanced upright centre.",
        distractors: [
          "Hold the model upright by hand whenever someone looks at it.",
          "Flatten the entire sheet so it has no supporting structure.",
          "Ask for tape and attach the sheet to the wall."
        ],
        explanation: "The folds create structure from the permitted material and allow the model to stand without external support."
      }
    ],
    5: [
      {
        taskType: "conceptual-association",
        brief: "Consider the words: compass, recipe, and map.",
        prompt: "Which idea connects all three most directly?",
        answer: "Directions",
        distractors: ["Temperature", "Decoration", "Weight"],
        explanation: "A compass helps indicate direction, while recipes and maps can both provide directions to follow."
      },
      {
        taskType: "conceptual-association",
        brief: "Consider the words: key, password, and door.",
        prompt: "Which concept links all three in a practical sense?",
        answer: "Access",
        distractors: ["Colour", "Distance", "Season"],
        explanation: "A key or password can provide access, and a door is something that may be opened to gain access."
      }
    ]
  };
  const bank = banks[difficulty];
  const item = bank[Math.floor(random() * bank.length)];
  return {
    id: "creative-" + difficulty + "-" + (seed >>> 0),
    family: "creative",
    difficulty,
    taskType: item.taskType,
    brief: item.brief,
    prompt: item.prompt,
    choices: shuffle([item.answer, ...item.distractors], random),
    answer: item.answer,
    explanation: item.explanation
  };
}

/** Scenario-based social and emotional reasoning practice; not a personality or diagnostic test. */
export function makeSocialEmotionalPuzzle(difficulty: Difficulty, seed = Date.now()): SocialEmotionalPuzzle {
  const random = seededRandom(seed);
  const items: Array<{
    taskType: SocialEmotionalPuzzle["taskType"];
    scenario: string;
    question: string;
    answer: string;
    distractors: string[];
    explanation: string;
  }> = [
    {
      taskType: "emotion-recognition",
      scenario: "During a group project, Sam says, “I’m disappointed. I spent a long time preparing, but my work was not included.” Sam speaks calmly and explains what happened.",
      question: "Which emotion does Sam explicitly describe?",
      answer: "Disappointment",
      distractors: ["Excitement", "Relief", "Amusement"],
      explanation: "Sam directly names disappointment and links it to an unmet expectation."
    },
    {
      taskType: "perspective-taking",
      scenario: "A teammate has not replied to a planning message. Later, you learn they were caring for a family member and had limited time to use their phone.",
      question: "Which response best shows perspective-taking?",
      answer: "Ask how they are doing and agree on a realistic way to catch up.",
      distractors: ["Assume they do not care about the project.", "Tell the whole group they are unreliable.", "Remove their name from the project without speaking to them."],
      explanation: "Perspective-taking considers information about another person's circumstances before judging their actions."
    },
    {
      taskType: "social-reasoning",
      scenario: "In a meeting, two people begin speaking at the same time. One pauses, listens, and then invites the other person to finish before adding their point.",
      question: "What social skill is most clearly demonstrated?",
      answer: "Taking turns and showing active listening.",
      distractors: ["Avoiding all disagreement.", "Trying to control the discussion.", "Changing the subject to end the conversation."],
      explanation: "Allowing the other person to finish supports turn-taking and attentive communication."
    },
    {
      taskType: "conflict-resolution",
      scenario: "Two classmates disagree about how to divide tasks. Both feel the workload is unfair, and the deadline is approaching.",
      question: "What is the most constructive next step?",
      answer: "Hear both concerns and agree on a clear, balanced task division.",
      distractors: ["Let the disagreement continue until someone gives up.", "Assign all remaining work to one person.", "Ignore the deadline and stop communicating."],
      explanation: "A fair discussion of needs followed by a specific agreement addresses the problem collaboratively."
    },
    {
      taskType: "social-cues",
      scenario: "You explain an idea. Your listener looks puzzled and asks, “Could you show me an example?” They remain engaged and continue asking questions.",
      question: "What is the most reasonable interpretation of this cue?",
      answer: "They may need a clearer explanation or a concrete example.",
      distractors: ["They are definitely insulting your idea.", "They have understood everything already.", "They want you to stop speaking immediately."],
      explanation: "A request for an example is evidence that more explanation may help; it does not establish a hostile intention."
    }
  ];
  const item = items[difficulty - 1];
  const choices = shuffle([item.answer, ...item.distractors], random);
  return {
    id: `social-emotional-${difficulty}-${seed >>> 0}`,
    family: "social-emotional",
    difficulty,
    taskType: item.taskType,
    scenario: item.scenario,
    question: item.question,
    choices,
    answer: item.answer,
    explanation: item.explanation
  };
}

/** Creates attention tasks covering selective, sustained, divided and controlled visual attention. */
export function makeAttentionPuzzle(difficulty: Difficulty, seed = Date.now()): AttentionPuzzle {
  const random = seededRandom(seed);
  const taskType: AttentionPuzzle["taskType"] =
    difficulty === 1 ? "selective-search" :
    difficulty === 2 ? "sustained-vigilance" :
    difficulty === 3 ? "divided-attention" :
    difficulty === 4 ? "visual-tracking" : "distraction-control";
  const symbols = ["●", "▲", "■", "◆", "✚", "⬟"];
  let prompt = "";
  let stimulus: string[] = [];
  let answer = "";
  let choices: string[] = [];
  let rule = "";

  if (taskType === "selective-search" || taskType === "sustained-vigilance") {
    const target = symbols[Math.floor(random() * 3)];
    const length = taskType === "selective-search" ? 18 : 28 + difficulty * 2;
    const count = 2 + Math.floor(random() * 5);
    const distractors = symbols.filter((symbol) => symbol !== target);
    stimulus = Array.from({ length }, () => distractors[Math.floor(random() * distractors.length)]);
    const positions = new Set<number>();
    while (positions.size < count) positions.add(Math.floor(random() * length));
    for (const position of positions) stimulus[position] = target;
    answer = String(count);
    prompt = taskType === "selective-search"
      ? `Focus on ${target}. How many times does it appear?`
      : `Maintain focus across the full stream. Count every ${target}; ignore all other symbols.`;
    const alternatives = shuffle([-2, -1, 1, 2, 3, -3], random)
      .map((offset) => String(count + offset)).filter((value) => Number(value) >= 0);
    choices = [answer, ...alternatives].filter((value, index, all) => all.indexOf(value) === index).slice(0, 4);
    while (choices.length < 4) choices.push(String(count + 4 + choices.length));
    rule = `There are exactly ${count} target symbols in the stream.`;
  } else if (taskType === "divided-attention") {
    const topTarget = symbols[0];
    const bottomTarget = symbols[1];
    const topCount = 1 + Math.floor(random() * 4);
    const bottomCount = 1 + Math.floor(random() * 4);
    const makeStream = (target: string, count: number) => {
      const other = symbols.filter((symbol) => symbol !== target);
      const stream = Array.from({ length: 12 }, () => other[Math.floor(random() * other.length)]);
      const positions = new Set<number>();
      while (positions.size < count) positions.add(Math.floor(random() * stream.length));
      for (const position of positions) stream[position] = target;
      return stream;
    };
    stimulus = [...makeStream(topTarget, topCount), "│", ...makeStream(bottomTarget, bottomCount)];
    answer = `${topCount} / ${bottomCount}`;
    prompt = `Divide your attention: count ${topTarget} in the first row and ${bottomTarget} in the second row. Choose first-row count / second-row count.`;
    const candidates = new Set([answer]);
    for (const pair of [[topCount + 1, bottomCount], [topCount, bottomCount + 1], [Math.max(0, topCount - 1), bottomCount], [topCount, Math.max(0, bottomCount - 1)], [bottomCount, topCount]]) {
      candidates.add(`${pair[0]} / ${pair[1]}`);
    }
    choices = shuffle([answer, ...shuffle([...candidates].filter((candidate) => candidate !== answer), random).slice(0, 3)], random);
    rule = `The first row contains ${topCount} circles and the second row contains ${bottomCount} triangles.`;
  } else if (taskType === "visual-tracking") {
    const start = 7 + Math.floor(random() * 9);
    const moves = Array.from({ length: 5 + difficulty }, () => ["↑", "↓", "←", "→"][Math.floor(random() * 4)]);
    let row = Math.floor((start - 1) / 5);
    let col = (start - 1) % 5;
    for (const move of moves) {
      if (move === "↑") row = Math.max(0, row - 1);
      if (move === "↓") row = Math.min(4, row + 1);
      if (move === "←") col = Math.max(0, col - 1);
      if (move === "→") col = Math.min(4, col + 1);
    }
    const end = row * 5 + col + 1;
    answer = String(end);
    stimulus = moves;
    prompt = `Track a marker on a 5 × 5 numbered grid. It starts at cell ${start}. Follow each arrow in order. Which cell does it finish on?`;
    const options = new Set([end]);
    for (const offset of shuffle([-6, -5, -1, 1, 5, 6, -2, 2], random)) {
      const candidate = end + offset;
      if (candidate >= 1 && candidate <= 25) options.add(candidate);
      if (options.size === 4) break;
    }
    while (options.size < 4) options.add(((end + options.size + 7) % 25) + 1);
    choices = shuffle([...options].map(String), random);
    rule = `Following the arrows from cell ${start} ends at cell ${end}.`;
  } else {
    const targetPair = [symbols[Math.floor(random() * 3)], symbols[3 + Math.floor(random() * 3)]];
    const present = random() > 0.5;
    stimulus = Array.from({ length: 18 }, () => symbols[Math.floor(random() * symbols.length)]);
    if (present) {
      const at = Math.floor(random() * (stimulus.length - 1));
      stimulus[at] = targetPair[0];
      stimulus[at + 1] = targetPair[1];
    } else {
      // Build a stream that cannot contain the target pair, including across edits.
      stimulus = [];
      for (let index = 0; index < 18; index += 1) {
        const previous = stimulus[index - 1];
        const available = symbols.filter((symbol) => !(previous === targetPair[0] && symbol === targetPair[1]));
        stimulus.push(available[Math.floor(random() * available.length)]);
      }
    }
    answer = present ? "Present" : "Absent";
    prompt = `Ignore irrelevant symbols. Does the exact adjacent target pair ${targetPair[0]} ${targetPair[1]} appear anywhere in the stream?`;
    choices = shuffle(["Present", "Absent", "Only reversed", "Cannot determine"], random);
    rule = present ? "The exact target pair appears next to each other in the stream." : "The exact target pair does not appear next to each other in the stream.";
  }
  choices = shuffle([...new Set(choices)], random);
  while (choices.length < 4) choices.push(`Choice ${choices.length + 1}`);
  return {
    id: `attention-${difficulty}-${seed >>> 0}`,
    family: "attention", difficulty, taskType, prompt, stimulus, choices, answer, rule,
    explanation: `${rule} Correct response: ${answer}.`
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


/** Creates age-appropriate verbal reasoning items with a single unambiguous keyed answer. */
/** Creates non-verbal abstract pattern items with explicit transformation rules. */
export function makeAbstractPuzzle(difficulty: Difficulty, seed = Date.now()): AbstractPuzzle {
 const random = seededRandom(seed);
 const templates: Record<Difficulty, Array<{prompt:string;sequence:string[];answer:string;wrong:string[];rule:string;patternType:AbstractPuzzle["patternType"]}>> = {
  1: [
   {prompt:"Study the sequence. Which symbol comes next?",sequence:["●","▲","■"],answer:"◆",wrong:["●","▲","⬟"],rule:"The symbols move through a repeating cycle: circle, triangle, square, diamond, then repeat.",patternType:"shape-cycle"},
   {prompt:"Find the next tile in the growing pattern.",sequence:["●","●●"],answer:"●●●",wrong:["●","●●●●","▲▲▲"],rule:"One identical symbol is added at each step.",patternType:"quantity"}
  ],
  2: [
   {prompt:"The same two-symbol pattern repeats. What comes next?",sequence:["●","▲","●","▲"],answer:"●",wrong:["■","◆","▲"],rule:"The sequence alternates between a circle and a triangle.",patternType:"alternation"},
   {prompt:"Continue the shape cycle.",sequence:["▲","■","◆","⬟"],answer:"●",wrong:["▲","■","◆"],rule:"Move one position forward through the five-symbol cycle; after the pentagon-like symbol, the cycle returns to a circle.",patternType:"shape-cycle"}
  ],
  3: [
   {prompt:"A symbol is added at every step. Which tile completes the sequence?",sequence:["●","●●","●●●","●●●●"],answer:"●●●●●",wrong:["●●●","●●●●●●","▲▲▲▲▲"],rule:"The quantity increases by exactly one while the symbol stays the same.",patternType:"quantity"},
   {prompt:"Identify the repeating pair pattern.",sequence:["●▲","■◆","●▲","■◆"],answer:"●▲",wrong:["●■","◆▲","■◆"],rule:"Two different pairs alternate: circle-triangle, then square-diamond.",patternType:"alternation"}
  ],
  4: [
   {prompt:"The sequence skips one position each time in the symbol cycle. What follows?",sequence:["●","■","⬟","▲"],answer:"◆",wrong:["●","■","⬟"],rule:"Advance two positions through the cycle circle, triangle, square, diamond, pentagon, then wrap around.",patternType:"step-cycle"},
   {prompt:"Both the quantity and fill alternate. Choose the next tile.",sequence:["●","○○","●●●","○○○○"],answer:"●●●●●",wrong:["○○○○○","●●●●","○○○○○○"],rule:"The number of symbols increases by one each time, while filled and outline symbols alternate.",patternType:"dual-rule"}
  ],
  5: [
   {prompt:"Track the two rules operating together. Which tile comes next?",sequence:["●▲","▲■","■◆","◆⬟"],answer:"⬟●",wrong:["●▲","⬟◆","◆●"],rule:"Each pair moves one step forward through the cycle; the second symbol becomes the first symbol in the next pair.",patternType:"dual-rule"},
   {prompt:"The sequence alternates fill and increases the count. What is the next tile?",sequence:["●","○○","●●●","○○○○","●●●●●"],answer:"○○○○○○",wrong:["●●●●●●","○○○○○","●●●●"],rule:"The count rises by one at each step and the fill alternates filled and outline.",patternType:"dual-rule"}
  ]
 };
 const item=templates[difficulty][Math.floor(random()*templates[difficulty].length)];
 return {id:"abstract-"+difficulty+"-"+(seed>>>0),family:"abstract",difficulty,prompt:item.prompt,sequence:item.sequence,choices:shuffle([item.answer,...item.wrong],random),answer:item.answer,rule:item.rule,patternType:item.patternType,explanation:item.rule+" The next tile is "+item.answer+"."};
}

export function makeVerbalPuzzle(difficulty: Difficulty, seed = Date.now()): VerbalPuzzle {
  const random = seededRandom(seed);
  const banks: Record<Difficulty, Array<Omit<VerbalPuzzle, "id" | "family" | "difficulty" | "choices" | "explanation"> & { wrong: string[]; explanation: string }>> = {
    1: [
      { skill: "vocabulary", prompt: "Choose the word closest in meaning to “brief”.", question: "Which word is closest in meaning?", answer: "Short", wrong: ["Heavy", "Bright", "Quiet"], explanation: "Brief means lasting only a short time or using few words." },
      { skill: "antonym", prompt: "Choose the opposite of “ancient”.", question: "Which word means the opposite?", answer: "Modern", wrong: ["Historic", "Old", "Traditional"], explanation: "Ancient means very old; modern means relating to the present." },
      { skill: "analogy", prompt: "Bird is to nest as bee is to ____.", question: "Complete the relationship.", answer: "Hive", wrong: ["Web", "Burrow", "Stable"], explanation: "A nest is a bird's home; a hive is a bee's home." },
      { skill: "relationship", prompt: "Which item does not belong with the others?", question: "Select the odd one out.", answer: "Carrot", wrong: ["Mango", "Orange", "Banana"], explanation: "Carrot is a vegetable; the others are fruits." },
      { skill: "comprehension", prompt: "Ada left home with an umbrella. It began to rain before she reached the bus stop.", question: "Why was the umbrella useful?", answer: "It helped protect her from the rain.", wrong: ["It made the bus arrive.", "It stopped the rain.", "It showed her the way."], explanation: "The passage says it rained, so the umbrella helped keep Ada dry." }
    ],
    2: [
      { skill: "vocabulary", prompt: "Choose the closest meaning of “reluctant”.", question: "What does reluctant mean?", answer: "Unwilling", wrong: ["Excited", "Careless", "Certain"], explanation: "Reluctant describes someone who is hesitant or unwilling." },
      { skill: "antonym", prompt: "Choose the opposite of “expand”.", question: "Which word is the best opposite?", answer: "Shrink", wrong: ["Increase", "Extend", "Enlarge"], explanation: "To expand is to grow; to shrink is to become smaller." },
      { skill: "analogy", prompt: "Author is to book as composer is to ____.", question: "Complete the relationship.", answer: "Music", wrong: ["Brush", "Building", "Medicine"], explanation: "An author creates a book; a composer creates music." },
      { skill: "relationship", prompt: "Which pair has the same relationship as “doctor : hospital”?", question: "Choose the best matching pair.", answer: "Teacher : school", wrong: ["Pilot : runway", "Chef : menu", "Driver : ticket"], explanation: "Both pairs connect a professional with a common workplace." },
      { skill: "comprehension", prompt: "The library extended its opening hours during exam week. More students visited in the evenings than usual.", question: "What is the most reasonable conclusion?", answer: "The longer hours gave students more time to study there.", wrong: ["The library stopped opening in the morning.", "Every student visited the library.", "The exams were cancelled."], explanation: "The passage links extended hours with more evening visits; it does not prove every student attended." }
    ],
    3: [
      { skill: "vocabulary", prompt: "Choose the closest meaning of “meticulous”.", question: "Which description best matches the word?", answer: "Very careful about details", wrong: ["Quick to become angry", "Unwilling to cooperate", "Easily distracted"], explanation: "Meticulous means showing great attention to detail." },
      { skill: "antonym", prompt: "Choose the opposite of “scarce”.", question: "Which word is the best antonym?", answer: "Abundant", wrong: ["Limited", "Rare", "Insufficient"], explanation: "Scarce means in short supply; abundant means plentiful." },
      { skill: "analogy", prompt: "Thermometer is to temperature as compass is to ____.", question: "Complete the relationship.", answer: "Direction", wrong: ["Distance", "Weight", "Speed"], explanation: "A thermometer measures temperature; a compass indicates direction." },
      { skill: "relationship", prompt: "Which pair follows the relationship “instrument : measurement”?", question: "Select the matching pair.", answer: "Scale : weight", wrong: ["Clock : calendar", "Map : journey", "Window : sunlight"], explanation: "A scale is an instrument used to measure weight." },
      { skill: "comprehension", prompt: "A town planted trees along its busiest road. The project report noted lower afternoon surface temperatures beneath the new tree cover, but it did not measure air quality.", question: "Which conclusion is supported by the report?", answer: "The shaded road surfaces were cooler in the afternoon.", wrong: ["The town's air pollution decreased.", "Every road in town became cooler.", "The trees caused more traffic."], explanation: "Only lower surface temperatures under the tree cover were measured; air quality was not measured." }
    ],
    4: [
      { skill: "vocabulary", prompt: "In the sentence “The evidence was inconclusive”, what does “inconclusive” mean?", question: "Choose the best interpretation.", answer: "It did not establish a definite result.", wrong: ["It proved the claim beyond doubt.", "It was deliberately hidden.", "It was unrelated to the investigation."], explanation: "Inconclusive evidence does not lead to a definite conclusion." },
      { skill: "antonym", prompt: "Choose the opposite of “mitigate”.", question: "Which word is the best antonym?", answer: "Aggravate", wrong: ["Relieve", "Reduce", "Ease"], explanation: "Mitigate means make less severe; aggravate means make worse." },
      { skill: "analogy", prompt: "Blueprint is to building as outline is to ____.", question: "Complete the relationship.", answer: "Essay", wrong: ["Library", "Dictionary", "Printer"], explanation: "A blueprint guides construction; an outline guides the writing of an essay." },
      { skill: "relationship", prompt: "Which pair has the same logical relationship as “premise : conclusion”?", question: "Choose the closest match.", answer: "Evidence : inference", wrong: ["Question : punctuation", "Chapter : alphabet", "Tool : colour"], explanation: "A conclusion is drawn from premises, just as an inference is drawn from evidence." },
      { skill: "comprehension", prompt: "A researcher found that students who slept longer tended to recall more words the next morning. The study observed a relationship but did not assign sleep schedules.", question: "What can be concluded most carefully?", answer: "Longer sleep was associated with better recall in this study.", wrong: ["Longer sleep was proven to cause better recall.", "Every student who slept longer recalled every word.", "Sleep duration had no relationship with recall."], explanation: "An observational association does not by itself establish causation." }
    ],
    5: [
      { skill: "vocabulary", prompt: "In “Her account was candid, even when the truth was uncomfortable”, what does “candid” mean?", question: "Choose the most precise meaning.", answer: "Frank and truthful", wrong: ["Carefully rehearsed", "Vague and indirect", "Overly formal"], explanation: "Candid means open, honest and direct." },
      { skill: "antonym", prompt: "Choose the opposite of “ephemeral”.", question: "Which word is the strongest antonym?", answer: "Enduring", wrong: ["Temporary", "Brief", "Fleeting"], explanation: "Ephemeral means short-lived; enduring means lasting." },
      { skill: "analogy", prompt: "Catalyst is to reaction as stimulus is to ____.", question: "Complete the closest relationship.", answer: "Response", wrong: ["Obstacle", "Measurement", "Description"], explanation: "A catalyst helps initiate or accelerate a reaction; a stimulus elicits a response." },
      { skill: "relationship", prompt: "Which pair best matches “theory : explanatory framework”?", question: "Select the pair with the same relationship.", answer: "Hypothesis : testable proposition", wrong: ["Observation : final proof", "Data : personal preference", "Experiment : guaranteed result"], explanation: "A theory is an explanatory framework; a hypothesis is a proposition that can be tested." },
      { skill: "comprehension", prompt: "A city introduced a cycle lane on one route. Counts showed more cyclists using that route afterward, while counts on nearby streets remained similar. The report did not track whether former car users switched to cycling.", question: "Which statement is best supported?", answer: "Cyclist use increased on the route with the new lane.", wrong: ["The lane reduced total citywide car journeys.", "Nearby streets became safer for cyclists.", "All additional cyclists were former car users."], explanation: "The counts support increased cycling on that route, but do not identify where the cyclists came from or prove wider effects." }
    ]
  };
  const pool = banks[difficulty];
  const item = pool[Math.floor(random() * pool.length)];
  return {
    id: `verbal-${difficulty}-${seed >>> 0}`,
    family: "verbal",
    difficulty,
    skill: item.skill,
    prompt: item.prompt,
    question: item.question,
    choices: shuffle([item.answer, ...item.wrong], random),
    answer: item.answer,
    explanation: item.explanation
  };
}


/** Structured practice in monitoring, planning, checking and adapting thought. */

/** Evidence-based scientific and research reasoning practice. */

/** Structured decision-making practice using explicit goals, constraints and uncertainty. */
export function makeDecisionPuzzle(difficulty: Difficulty, seed = Date.now()): DecisionPuzzle {
  const random = seededRandom(seed);
  type Item = Omit<DecisionPuzzle, "id" | "family" | "difficulty" | "choices"> & { distractors: string[] };
  const banks: Record<Difficulty, Item[]> = {
    1: [
      {
        taskType: "risk-assessment",
        scenario: "A school event is planned outdoors. The forecast shows a moderate chance of rain, and the venue has an indoor hall available at no extra cost if organisers decide early.",
        question: "Which action manages the main risk while preserving a workable alternative?",
        answer: "Set a clear weather check time and prepare the indoor hall as a confirmed backup.",
        distractors: ["Ignore the forecast and make no backup plan.", "Cancel the event immediately without checking the forecast again.", "Wait until guests arrive before deciding what to do."],
        explanation: "A defined review point and ready backup reduce disruption without treating an uncertain forecast as a certainty."
      },
      {
        taskType: "risk-assessment",
        scenario: "A project depends on one important file. The file exists on a single laptop, and the laptop is often carried between locations.",
        question: "Which action most directly reduces the risk of losing the work?",
        answer: "Make a verified backup in a separate secure location and check that it can be restored.",
        distractors: ["Rename the file several times on the same laptop.", "Assume the laptop will never be lost or damaged.", "Wait until the project ends before thinking about backups."],
        explanation: "A separate, tested backup reduces reliance on one device and makes recovery possible."
      }
    ],
    2: [
      {
        taskType: "strategic-planning",
        scenario: "A team must publish a report by Friday. The report needs verified data before writing can be completed, and the final draft must be reviewed before publication.",
        question: "Which sequence best respects the task dependencies?",
        answer: "Verify the data, draft the report, review it, then publish by the deadline.",
        distractors: ["Publish first, then collect data and write the report.", "Review an unfinished report before the data is verified, then skip drafting.", "Ask everyone to work on the same final step without assigning responsibilities."],
        explanation: "The sequence follows the stated dependencies: reliable data is needed for the draft, and review follows drafting."
      },
      {
        taskType: "strategic-planning",
        scenario: "You have two hours to prepare for a presentation. The slides are incomplete, the key facts need checking, and the room setup takes only a few minutes.",
        question: "Which plan best protects the essential outcome?",
        answer: "Check the key facts, finish the essential slides, reserve time for a final review, and then set up the room.",
        distractors: ["Spend the full two hours decorating the title slide.", "Set up the room first and assume the facts are correct.", "Start several optional tasks and leave the main slides unfinished."],
        explanation: "This plan prioritises accuracy and the core deliverable, while reserving time for review and the short setup task."
      }
    ],
    3: [
      {
        taskType: "resource-allocation",
        scenario: "A club has 12 budget units. Printing costs 2 units per pack, refreshments cost 3 units per pack, and transport support costs 4 units per pack. The club must fund at least one of each and wants to spend the full budget.",
        question: "Which allocation uses exactly 12 units and funds all three needs?",
        answer: "One printing pack, two refreshments packs and one transport pack.",
        distractors: ["One printing pack, one refreshments pack and one transport pack.", "Three printing packs, one refreshments pack and one transport pack.", "Two printing packs, one refreshments pack and one transport pack."],
        explanation: "Printing costs 2 units, two refreshments packs cost 6, and transport costs 4. The total is exactly 12 units."
      },
      {
        taskType: "resource-allocation",
        scenario: "A volunteer team has 10 hours available. A safety check needs 4 hours, essential registration needs 3 hours, and optional decoration needs 5 hours. Safety and registration must both be completed.",
        question: "Which allocation protects both essential tasks and stays within the 10-hour limit?",
        answer: "Complete the 4-hour safety check and 3-hour registration, leaving 3 hours unused or available for a smaller optional task.",
        distractors: ["Spend 5 hours on decoration and only 3 hours on registration.", "Spend 4 hours on safety and 5 hours on decoration, skipping registration.", "Spend all 10 hours decorating before the safety check."],
        explanation: "The two mandatory tasks require 7 hours. The remaining 3 hours are insufficient for the full 5-hour decoration task."
      }
    ],
    4: [
      {
        taskType: "trade-off-analysis",
        scenario: "A team must choose a delivery option. Option A costs 8 points and takes 2 days. Option B costs 5 points and takes 4 days. The team has a maximum budget of 6 points and the delivery must arrive within 5 days.",
        question: "Which option meets both constraints while using the budget efficiently?",
        answer: "Option B, because it costs 5 points and arrives within 4 days.",
        distractors: ["Option A, because it is faster even though it exceeds the budget.", "Neither option, because both take more than 1 day.", "Choose both options because having more choices is always better."],
        explanation: "Option B satisfies the stated budget and deadline. Option A misses the budget constraint."
      },
      {
        taskType: "trade-off-analysis",
        scenario: "A device can be purchased in two versions. Version X costs ₦40,000 and has a 1-year warranty. Version Y costs ₦48,000 and has a 3-year warranty. Your budget is ₦50,000 and long-term repair protection is the main priority.",
        question: "Which choice best matches the stated priority and budget?",
        answer: "Version Y, because it stays within budget and offers the longer warranty.",
        distractors: ["Version X, because the lowest price always matters more than the stated priority.", "Neither version, because both exceed the ₦30,000 price.", "Buy both versions to maximise the number of devices."],
        explanation: "Version Y costs less than the ₦50,000 limit and better matches the priority of longer repair protection."
      }
    ],
    5: [
      {
        taskType: "probability-decision",
        scenario: "Two independent systems are available. System A succeeds with probability 0.8 and gives 100 points on success, with 0 points otherwise. System B succeeds with probability 0.6 and gives 150 points on success, with 0 points otherwise.",
        question: "Using expected points alone, which system has the higher expected outcome?",
        answer: "System B, with 90 expected points compared with 80 for System A.",
        distractors: ["System A, with 100 expected points compared with 60 for System B.", "Both systems have the same expected outcome of 80 points.", "System B, because its success probability is higher."],
        explanation: "Expected points are probability multiplied by the success payoff: A = 0.8 × 100 = 80; B = 0.6 × 150 = 90. This comparison does not describe risk preference or guarantee an individual outcome."
      },
      {
        taskType: "probability-decision",
        scenario: "A small project has a 20% chance of earning ₦50,000 and an 80% chance of earning ₦10,000. A second project guarantees ₦17,000. Ignore costs and assume the stated probabilities are reliable.",
        question: "Which choice has the higher expected monetary value?",
        answer: "The first project, with an expected value of ₦18,000 compared with ₦17,000 guaranteed.",
        distractors: ["The guaranteed project, because its value is ₦20,000.", "Both projects have an expected value of ₦17,000.", "The first project, because its expected value is ₦50,000."],
        explanation: "The first project's expected value is 0.2 × ₦50,000 + 0.8 × ₦10,000 = ₦18,000. A higher expected value does not mean it is best for every risk preference."
      }
    ]
  };
  const item = banks[difficulty][Math.floor(random() * banks[difficulty].length)];
  return {
    id: "decision-" + difficulty + "-" + (seed >>> 0),
    family: "decision",
    difficulty,
    taskType: item.taskType,
    scenario: item.scenario,
    question: item.question,
    choices: shuffle([item.answer, ...item.distractors], random),
    answer: item.answer,
    explanation: item.explanation
  };
}

export function makeScientificResearchPuzzle(difficulty: Difficulty, seed = Date.now()): ScientificResearchPuzzle {
  const random = seededRandom(seed);
  type Item = Omit<ScientificResearchPuzzle, "id" | "family" | "difficulty" | "choices"> & { distractors: string[] };
  const banks: Record<Difficulty, Item[]> = {
    1: [
      {
        taskType: "scientific-reasoning",
        scenario: "A class observes that a metal spoon left in hot tea becomes warm. They record the spoon's temperature before and after placing it in the cup.",
        question: "Which statement is a direct observation rather than an explanation?",
        answer: "The spoon's measured temperature increased.",
        distractors: ["The spoon became warm because metal conducts heat.", "The tea transferred energy through every possible route.", "All materials would heat at exactly the same rate."],
        explanation: "The temperature change is what was measured. Heat conduction is an explanation for the observation."
      },
      {
        taskType: "scientific-reasoning",
        scenario: "A researcher counts 18 birds at a feeder on Monday and 25 on Tuesday. No other measurements have yet been collected.",
        question: "Which conclusion is most directly supported by these observations?",
        answer: "More birds were counted at the feeder on Tuesday than on Monday.",
        distractors: ["The bird population permanently increased.", "The weather caused the higher count.", "Every bird in the area visited the feeder on Tuesday."],
        explanation: "The counts support a difference between those two observations, not a long-term trend or its cause."
      }
    ],
    2: [
      {
        taskType: "hypothesis-formation",
        scenario: "A student wonders whether the amount of light affects the growth of the same type of bean plant.",
        question: "Which is the clearest testable hypothesis?",
        answer: "If bean plants receive more hours of light each day, then their average height after four weeks will be greater, when other conditions are kept similar.",
        distractors: ["Light is good and plants probably like it.", "All plants grow well in every condition.", "The tallest plant will always be the healthiest."],
        explanation: "A useful hypothesis predicts a measurable outcome and identifies the conditions being compared."
      },
      {
        taskType: "hypothesis-formation",
        scenario: "A team wants to investigate whether a short revision quiz improves students' recall of a lesson.",
        question: "Which hypothesis could be tested with collected data?",
        answer: "Students who complete a short retrieval quiz will score higher on a later recall test than comparable students who do not.",
        distractors: ["Quizzes are always the best way to learn.", "Students enjoy every quiz equally.", "Revision is an interesting topic."],
        explanation: "The proposed statement predicts a measurable difference between groups on a later recall test."
      }
    ],
    3: [
      {
        taskType: "experimental-design",
        scenario: "A class tests whether a new fertiliser changes plant growth. They use the same plant species, equal-sized pots and the same watering schedule.",
        question: "Which design choice would best help isolate the fertiliser's effect?",
        answer: "Randomly assign similar plants to fertiliser and no-fertiliser groups, keeping other conditions alike.",
        distractors: ["Give the fertiliser group larger pots and more water.", "Use only the tallest plants in the fertiliser group.", "Place every fertilised plant in sunlight and every other plant in shade."],
        explanation: "A comparison group and random allocation reduce alternative explanations for any observed growth difference."
      },
      {
        taskType: "experimental-design",
        scenario: "A researcher compares two ways of teaching a vocabulary list and wants to know which method leads to better recall.",
        question: "Which procedure creates the fairest comparison?",
        answer: "Use comparable learners, the same study time and the same recall test, changing only the teaching method.",
        distractors: ["Give one group twice as much study time and a different test.", "Let learners choose whichever group they prefer, then ignore those differences.", "Test one group immediately and the other a week later."],
        explanation: "Keeping relevant conditions consistent makes the teaching method the main planned difference between groups."
      }
    ],
    4: [
      {
        taskType: "statistical-interpretation",
        scenario: "A survey of 40 volunteers finds that 30 prefer online lessons. The volunteers were recruited from a technology club.",
        question: "What is the most careful interpretation?",
        answer: "In this volunteer sample, 30 of 40 preferred online lessons; the result may not represent all students.",
        distractors: ["Exactly 75% of all students prefer online lessons.", "The survey proves online lessons cause better learning.", "The 10 people who preferred another format must be incorrect."],
        explanation: "The sample proportion is 75%, but volunteer recruitment from one club can limit how widely the finding generalises."
      },
      {
        taskType: "statistical-interpretation",
        scenario: "A study finds that people who carry umbrellas are more likely to wear raincoats. The study is observational and does not assign umbrella use.",
        question: "Which conclusion is best supported?",
        answer: "Umbrella use and raincoat use are associated, but the observation does not show that one causes the other.",
        distractors: ["Carrying an umbrella causes people to wear raincoats.", "Raincoats cause rainfall.", "The association proves that every umbrella carrier wears a raincoat."],
        explanation: "An observed association can arise because both behaviours relate to rainy weather; association alone does not establish causation."
      }
    ],
    5: [
      {
        taskType: "evidence-evaluation",
        scenario: "A product report claims a study proves a new learning app works. The report describes 12 volunteers, gives no comparison group and is funded by the app's maker.",
        question: "What is the most responsible next step before accepting the claim?",
        answer: "Examine the full methods and results, look for suitable comparison studies and seek independent replication.",
        distractors: ["Accept the claim because the report uses the word 'proves'.", "Reject every result only because the study is small.", "Assume the app works for everyone because some volunteers improved."],
        explanation: "Small samples, missing comparisons and possible conflicts of interest warrant scrutiny, transparent methods and independent evidence."
      },
      {
        taskType: "evidence-evaluation",
        scenario: "Two studies report different effects for the same intervention. One uses a small, self-selected sample; the other uses a larger, preregistered sample with a comparison group.",
        question: "Which approach best evaluates the disagreement?",
        answer: "Compare methods, sample selection, uncertainty and outcome measures before weighing the findings.",
        distractors: ["Choose whichever result matches your prior opinion.", "Average the two headline percentages without checking their methods.", "Assume the larger study is automatically flawless and needs no review."],
        explanation: "Evidence quality depends on design, measurement and uncertainty as well as sample size; neither result should be accepted uncritically."
      }
    ]
  };
  const item = banks[difficulty][Math.floor(random() * banks[difficulty].length)];
  return {
    id: "scientific-research-" + difficulty + "-" + (seed >>> 0),
    family: "scientific-research",
    difficulty,
    taskType: item.taskType,
    scenario: item.scenario,
    question: item.question,
    choices: shuffle([item.answer, ...item.distractors], random),
    answer: item.answer,
    explanation: item.explanation
  };
}

export function makeMetacognitivePuzzle(difficulty: Difficulty, seed = Date.now()): MetacognitivePuzzle {
  const random = seededRandom(seed);
  type Item = Omit<MetacognitivePuzzle, "id" | "family" | "difficulty" | "choices"> & { distractors: string[] };
  const banks: Record<Difficulty, Item[]> = {
    1: [
      {
        taskType: "self-monitoring",
        brief: "A learner sees the number pattern 2, 4, 8, 16 and writes 32 as the next term.",
        prompt: "Before submitting, what is the most useful self-check?",
        answer: "Check whether multiplying each term by 2 explains every step.",
        distractors: ["Change the answer because it was the first idea.", "Choose a different number without checking the pattern.", "Assume the answer is correct because it looks familiar."],
        explanation: "A self-check tests the proposed rule against every visible transition, not just the final answer."
      },
      {
        taskType: "self-monitoring",
        brief: "You have solved a short word problem and obtained an answer of 240, but the question asks for a quantity shared equally among 6 groups.",
        prompt: "Which check is most useful before you finish?",
        answer: "Multiply 240 by 6 and see whether that total matches the original quantity.",
        distractors: ["Rewrite the answer more neatly without checking it.", "Assume division questions always have answers below 100.", "Remove a digit because 240 looks large."],
        explanation: "Reversing an equal-sharing operation checks whether the result reconstructs the stated total."
      }
    ],
    2: [
      {
        taskType: "strategy-selection",
        brief: "You need to calculate 19 × 21 without a calculator.",
        prompt: "Which strategy is likely to make the calculation simpler?",
        answer: "Use (20 − 1)(20 + 1) = 20² − 1².",
        distractors: ["Add 19 and 21, then multiply the sum by 10.", "Estimate a random value and use it as the exact answer.", "Write 19 twenty-one times and add the results."],
        explanation: "The numbers are equally spaced around 20, so the difference-of-squares identity gives 400 − 1 = 399."
      },
      {
        taskType: "strategy-selection",
        brief: "A long article contains five sections, and you need to locate its explanation of a specific term.",
        prompt: "Which first strategy best balances speed and accuracy?",
        answer: "Scan headings and the document search for the term, then read the matching section in context.",
        distractors: ["Read every sentence repeatedly from the beginning.", "Read only the final sentence and guess.", "Ignore the headings and select a paragraph at random."],
        explanation: "Headings and targeted search narrow the location; reading the surrounding section checks the term's meaning in context."
      }
    ],
    3: [
      {
        taskType: "error-detection",
        brief: "A learner solves 3(x + 2) = 18 as follows: Step 1: 3x + 2 = 18. Step 2: 3x = 16. Step 3: x = 16/3.",
        prompt: "Where does the first mathematical error occur?",
        answer: "Step 1: the 3 must multiply both x and 2, giving 3x + 6.",
        distractors: ["Step 2: subtracting 2 from 18 is invalid.", "Step 3: dividing both sides by 3 is invalid.", "There is no error; every step is correct."],
        explanation: "The distributive property applies to both terms inside the parentheses. Later steps follow from the incorrect first line."
      },
      {
        taskType: "error-detection",
        brief: "A learner evaluates 5 + 2 × 3 as (5 + 2) × 3 = 21.",
        prompt: "Which rule was applied incorrectly?",
        answer: "Multiplication should be performed before addition, so the value is 5 + 6 = 11.",
        distractors: ["Addition must always be performed before multiplication.", "The expression cannot be evaluated without parentheses.", "The multiplication sign means subtraction."],
        explanation: "The standard order of operations places multiplication before addition unless parentheses specify otherwise."
      }
    ],
    4: [
      {
        taskType: "confidence-calibration",
        brief: "You have selected an answer after checking the evidence. Some questions in this session may be deliberately challenging.",
        prompt: "Before submitting, rate how confident you are that your selected answer is correct. Your rating will be compared with your actual result across the session.",
        answer: "Confidence is recorded separately from correctness.",
        distractors: ["Confidence is treated as proof that the answer is correct.", "A high confidence rating automatically increases the score.", "A low confidence rating automatically makes the answer incorrect."],
        explanation: "Confidence and correctness are different signals. Calibration looks at how closely confidence ratings align with observed accuracy over repeated answers."
      },
      {
        taskType: "confidence-calibration",
        brief: "Imagine you answered 10 comparable questions and marked 8 of them as highly likely to be correct. You later discover that 5 of those 8 answers were correct.",
        prompt: "What would be the most useful reflection?",
        answer: "My confidence in that high-confidence group was greater than its observed accuracy.",
        distractors: ["High confidence guarantees correctness on future questions.", "The three incorrect answers should be removed from the record.", "One small group proves my general ability on every subject."],
        explanation: "In this small sample, 5 of 8 high-confidence answers were correct, so the confidence estimate exceeded the observed result."
      }
    ],
    5: [
      {
        taskType: "learning-adaptation",
        brief: "After rereading a chapter several times, you still struggle to recall its main ideas without looking. You have another short study session available.",
        prompt: "Which adjustment is most likely to help you test and improve recall?",
        answer: "Close the book, retrieve the main ideas from memory, check gaps, and revisit them after a spaced interval.",
        distractors: ["Reread the same pages again without testing recall.", "Highlight every sentence and avoid practice questions.", "Stop studying the topic because one attempt was difficult."],
        explanation: "Retrieval practice reveals what is remembered, feedback identifies gaps, and spaced review gives another opportunity to strengthen recall."
      },
      {
        taskType: "learning-adaptation",
        brief: "You repeatedly make mistakes on multi-step tasks because you lose track of intermediate results.",
        prompt: "Which learning adjustment directly addresses the pattern you observed?",
        answer: "Write each intermediate step, check it before continuing, and review recurring error points.",
        distractors: ["Work faster and avoid writing anything down.", "Repeat the same method without examining the errors.", "Change to an unrelated topic after every mistake."],
        explanation: "The adjustment responds to the observed source of mistakes by making intermediate reasoning visible and checkable."
      }
    ]
  };
  const pool = banks[difficulty];
  const item = pool[Math.floor(random() * pool.length)];
  return {
    id: "metacognitive-" + difficulty + "-" + (seed >>> 0),
    family: "metacognitive",
    difficulty,
    taskType: item.taskType,
    brief: item.brief,
    prompt: item.prompt,
    choices: shuffle([item.answer, ...item.distractors], random),
    answer: item.answer,
    explanation: item.explanation
  };
}


/** Scenario-based systems reasoning with explicit relationships and constraints. */
export function makeSystemsPuzzle(difficulty: Difficulty, seed = Date.now()): SystemsPuzzle {
  const random = seededRandom(seed);
  type Item = Omit<SystemsPuzzle, "id" | "family" | "difficulty" | "choices"> & { distractors: string[] };
  const banks: Record<Difficulty, Item[]> = {
    1: [
      {
        taskType: "systems-thinking",
        scenario: "A school event relies on four connected stages: notices reach families, families register, transport is arranged, and students arrive. Organisers report low attendance but have not measured how many people move from one stage to the next.",
        question: "What is the strongest first step for improving the whole system rather than guessing at one part?",
        answer: "Measure how many people move through each stage, then locate the largest drop-off.",
        distractors: [
          "Buy more refreshments before checking why attendance is low.",
          "Increase the number of seats even though the arrival problem is not understood.",
          "Change the event title and assume every stage will improve."
        ],
        explanation: "A connected process must be examined end to end. Stage-by-stage conversion data shows where the system is losing participants."
      },
      {
        taskType: "systems-thinking",
        scenario: "A community library has books, volunteers, opening hours and a loan desk. Visitors say they cannot borrow books, but the library has only counted the number of books on its shelves.",
        question: "Which investigation best reflects the library as a connected service?",
        answer: "Trace a visitor's journey from opening hours and help availability through search, checkout and return.",
        distractors: [
          "Buy more books without checking whether visitors can access the loan desk.",
          "Count the shelves again and treat the shelf total as the service result.",
          "Reduce opening hours before finding out when visitors need the service."
        ],
        explanation: "Service quality depends on how resources, people, access and processes work together, not on one isolated inventory number."
      }
    ],
    2: [
      {
        taskType: "causal-analysis",
        scenario: "A town notices that ice-cream sales and reports of sunburn both increase on the same weekends. The data does not show that buying ice cream changes anyone's exposure to sunlight.",
        question: "Which explanation is most defensible from the information given?",
        answer: "Hot, sunny weather may increase both ice-cream purchases and time spent in the sun.",
        distractors: [
          "Eating ice cream directly causes sunburn.",
          "Sunburn makes people buy ice cream later that same day.",
          "The two trends prove that one must be responsible for the other."
        ],
        explanation: "A shared factor can influence two observed outcomes. The correlation alone does not establish a causal link between the outcomes."
      },
      {
        taskType: "causal-analysis",
        scenario: "A school observes that classes using the computer room often have higher test scores. Those classes also receive extra teacher support, and no comparison has separated the effects.",
        question: "What should be done before concluding that computer-room use caused the higher scores?",
        answer: "Compare similar groups while accounting for teacher support and other relevant differences.",
        distractors: [
          "Declare the computers effective because the two measures rose together.",
          "Ignore teacher support because it was not the main thing being studied.",
          "Remove computers from every class without collecting further evidence."
        ],
        explanation: "Teacher support is a possible confounding factor. A fair comparison must account for other differences that could explain the result."
      }
    ],
    3: [
      {
        taskType: "feedback-loops",
        scenario: "A learning community gains users. More users share useful explanations, which makes the community more valuable and attracts still more users. The cycle continues without a built-in limit.",
        question: "What kind of feedback loop is described?",
        answer: "A reinforcing loop: growth in one part amplifies growth in the next cycle.",
        distractors: [
          "A balancing loop: the process automatically reduces the original growth.",
          "A one-way chain with no effect returning to an earlier stage.",
          "A random process in which each stage is unrelated to the others."
        ],
        explanation: "The loop reinforces its starting change: more users create more value, which attracts more users. Reinforcing describes amplification, not whether the outcome is good."
      },
      {
        taskType: "feedback-loops",
        scenario: "A water tank's level rises above its target. A float valve opens less as the level rises, reducing incoming water until the level returns toward the target.",
        question: "Which feedback pattern best describes the valve?",
        answer: "A balancing loop because its response opposes the rise and moves the level toward a target.",
        distractors: [
          "A reinforcing loop because a higher level causes an even higher level.",
          "No feedback, because the valve responds to the water level.",
          "A one-time action that has no relationship to the measured level."
        ],
        explanation: "Balancing feedback counteracts a change. The valve reduces inflow when the measured level is too high."
      }
    ],
    4: [
      {
        taskType: "bottleneck-analysis",
        scenario: "A document pipeline can receive 80 records per hour, verify 35 per hour, review 60 per hour and publish 55 per hour. Each record passes through all four stages in that order.",
        question: "What currently limits the maximum end-to-end throughput?",
        answer: "Verification, which limits the pipeline to 35 records per hour.",
        distractors: [
          "Receiving, which limits the pipeline to 80 records per hour.",
          "Review, which limits the pipeline to 60 records per hour.",
          "Publishing, which limits the pipeline to 55 records per hour."
        ],
        explanation: "The slowest required stage is the bottleneck. Improving a faster stage alone cannot raise total throughput above 35 records per hour."
      },
      {
        taskType: "bottleneck-analysis",
        scenario: "A repair team can inspect 24 devices per day, repair 9 per day and run final checks on 18 per day. Every device must pass through all three stages.",
        question: "Which capacity should be increased first to raise the team's completed devices per day?",
        answer: "Repair capacity, currently 9 devices per day.",
        distractors: [
          "Inspection capacity, currently 24 devices per day.",
          "Final-check capacity, currently 18 devices per day.",
          "The number of devices waiting in storage, without changing any stage."
        ],
        explanation: "Repair is the narrowest stage at 9 devices per day, so it caps completed output."
      }
    ],
    5: [
      {
        taskType: "dependency-analysis",
        scenario: "A launch can be published only after its written content is approved and its visual design is complete. Approval requires a finished draft. Design can be prepared independently while the draft is being written.",
        question: "Which tasks can begin immediately without breaking any dependency?",
        answer: "Write the draft and prepare the visual design in parallel.",
        distractors: [
          "Publish the launch first, then write the draft and request approval.",
          "Request final approval before a draft exists, and wait to begin design until publication.",
          "Complete publication before either the draft or the design is ready."
        ],
        explanation: "The draft is a prerequisite for approval, and both approval and design are prerequisites for publication. Drafting and design have no dependency on each other."
      },
      {
        taskType: "dependency-analysis",
        scenario: "A field report must be submitted after data collection, data validation and supervisor sign-off. Validation requires collected data, and sign-off requires validated data. Booking a meeting room is independent of all three.",
        question: "Which plan respects the dependency chain and uses parallel time sensibly?",
        answer: "Collect data, validate it, obtain sign-off, and book the meeting room at any convenient point.",
        distractors: [
          "Obtain sign-off before collecting or validating data.",
          "Submit the report before validation and supervisor sign-off.",
          "Wait until sign-off is complete before booking a room, because the room booking is a prerequisite."
        ],
        explanation: "The required chain is collection, validation, then sign-off. The room booking is independent and does not need to block the chain."
      }
    ]
  };
  const item = banks[difficulty][Math.floor(random() * banks[difficulty].length)];
  return {
    id: `systems-${difficulty}-${seed >>> 0}`,
    family: "systems",
    difficulty,
    taskType: item.taskType,
    scenario: item.scenario,
    question: item.question,
    choices: shuffle([item.answer, ...item.distractors], random),
    answer: item.answer,
    explanation: item.explanation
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


/** Mean squared error between confidence bands and observed correctness. Lower is better. */
export function calculateConfidenceBrierScore(records: ResponseRecord[]): number | null {
  const rated = records.filter((record) => record.confidenceLevel !== undefined);
  if (!rated.length) return null;
  const squaredErrors = rated.map((record) => {
    const confidence = (record.confidenceLevel as number) / 4;
    const outcome = record.correct ? 1 : 0;
    return (confidence - outcome) ** 2;
  });
  return squaredErrors.reduce((sum, error) => sum + error, 0) / squaredErrors.length;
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
