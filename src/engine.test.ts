import { describe, expect, it } from "vitest";
import {
  makeMatrixPuzzle,
  makeDeductivePuzzle,
  makeNumericalPuzzle,
  makeSequencePuzzle,
  makeSpatialPuzzle,
  makeWorkingMemoryPuzzle,
  makeVerbalPuzzle,
  makeAbstractPuzzle,
  makeProcessingSpeedPuzzle,
  makeAttentionPuzzle,
  makeSocialEmotionalPuzzle,
  makeCreativePuzzle,
  makeMetacognitivePuzzle,
  makeScientificResearchPuzzle,
  makeDecisionPuzzle,
  makeSystemsPuzzle,
  calculateConfidenceBrierScore,
  nextAdaptiveDifficulty
} from "./engine";

describe("shape sequence generator", () => {
  it("is reproducible for the same seed", () => {
    expect(makeSequencePuzzle(3, 1234)).toEqual(makeSequencePuzzle(3, 1234));
  });

  it("always includes one correct answer among four unique choices", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeSequencePuzzle(difficulty, difficulty * 100);
      expect(puzzle.choices).toHaveLength(4);
      expect(new Set(puzzle.choices).size).toBe(4);
      expect(puzzle.choices).toContain(puzzle.answer);
    }
  });
});

describe("matrix reasoning generator", () => {
  it("creates a 3 by 3 grid with only the final cell missing", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeMatrixPuzzle(difficulty, difficulty * 200);
      expect(puzzle.cells).toHaveLength(9);
      expect(puzzle.cells.slice(0, 8).every((cell) => cell !== null)).toBe(true);
      expect(puzzle.cells[8]).toBeNull();
    }
  });

  it("includes the correct answer in four unique choices", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeMatrixPuzzle(difficulty, difficulty * 300);
      expect(puzzle.choices).toHaveLength(4);
      expect(new Set(puzzle.choices).size).toBe(4);
      expect(puzzle.choices).toContain(puzzle.answer);
    }
  });

  it("is reproducible for the same seed", () => {
    expect(makeMatrixPuzzle(4, 9876)).toEqual(makeMatrixPuzzle(4, 9876));
  });
});

describe("adaptive difficulty", () => {
  it("steps up after three consecutive correct answers", () => {
    expect(nextAdaptiveDifficulty(2, [true, true, true])).toBe(3);
  });

  it("steps down after two consecutive incorrect answers", () => {
    expect(nextAdaptiveDifficulty(3, [true, false, false])).toBe(2);
  });

  it("does not exceed difficulty boundaries", () => {
    expect(nextAdaptiveDifficulty(5, [true, true, true])).toBe(5);
    expect(nextAdaptiveDifficulty(1, [false, false])).toBe(1);
  });
});

describe("spatial reasoning generator", () => {
  it("creates a deterministic rotation item with a valid target choice", () => {
    const first = makeSpatialPuzzle(3, 4567);
    expect(first).toEqual(makeSpatialPuzzle(3, 4567));
    expect([90, 180, 270]).toContain(first.rotation);
    expect(first.choices).toHaveLength(4);
    expect(new Set(first.choices).size).toBe(4);
    expect(first.choices).toContain(first.rotation);
    expect(first.answer).toBe(first.rotation);
  });
});

describe("working memory generator", () => {
  it("creates four unique recall options including the exact answer", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeWorkingMemoryPuzzle(difficulty, difficulty * 917);
      expect(puzzle.sequence.length).toBe(3 + difficulty);
      expect(puzzle.choices).toHaveLength(4);
      expect(new Set(puzzle.choices.map((option) => option.join("|"))).size).toBe(4);
      expect(puzzle.choices.some((option) => option.join("|") === puzzle.answer.join("|"))).toBe(true);
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeWorkingMemoryPuzzle(4, 4421)).toEqual(makeWorkingMemoryPuzzle(4, 4421));
  });
});

describe("numerical reasoning generator", () => {
  it("creates five visible terms and four unique numeric choices including the answer", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeNumericalPuzzle(difficulty, difficulty * 731);
      expect(puzzle.sequence).toHaveLength(5);
      expect(puzzle.choices).toHaveLength(4);
      expect(new Set(puzzle.choices).size).toBe(4);
      expect(puzzle.choices).toContain(puzzle.answer);
      expect(puzzle.sequence.every((value) => Number.isFinite(value))).toBe(true);
    }
  });

  it("is deterministic for a fixed seed", () => {
    expect(makeNumericalPuzzle(5, 8312)).toEqual(makeNumericalPuzzle(5, 8312));
  });

  it("alternates addition and multiplication at the highest level", () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const puzzle = makeNumericalPuzzle(5, seed);
      const add = puzzle.sequence[1] - puzzle.sequence[0];
      expect(puzzle.sequence[2]).toBe(puzzle.sequence[1] * 2);
      expect(puzzle.sequence[3]).toBe(puzzle.sequence[2] + add);
      expect(puzzle.sequence[4]).toBe(puzzle.sequence[3] * 2);
      expect(puzzle.answer).toBe(puzzle.sequence[4] + add);
    }
  });

  it("uses a consistent arithmetic or geometric progression below level five", () => {
    for (const difficulty of [1, 2, 3, 4] as const) {
      const puzzle = makeNumericalPuzzle(difficulty, 1200 + difficulty);
      const differences = puzzle.sequence.slice(1).map((value, index) => value - puzzle.sequence[index]);
      const ratios = puzzle.sequence.slice(1).map((value, index) => value / puzzle.sequence[index]);
      expect(differences.every((value) => value === differences[0]) || ratios.every((value) => value === ratios[0])).toBe(true);
    }
  });
});

describe("deductive reasoning generator", () => {
  it("creates four unique conclusions including the keyed answer", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeDeductivePuzzle(difficulty, difficulty * 991);
      expect(puzzle.choices).toHaveLength(4);
      expect(new Set(puzzle.choices).size).toBe(4);
      expect(puzzle.choices).toContain(puzzle.answer);
      expect(puzzle.prompt.length).toBeGreaterThan(10);
      expect(puzzle.question.length).toBeGreaterThan(5);
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeDeductivePuzzle(4, 9123)).toEqual(makeDeductivePuzzle(4, 9123));
  });
  it("produces a valid transitive syllogism conclusion at level one", () => {
    const puzzle = makeDeductivePuzzle(1, 1);
    expect(puzzle.answer).toMatch(/^Every .+ is a .+\.$/);
  });
});


describe("verbal intelligence generator", () => {
  it("creates four distinct options with exactly one keyed answer at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 20; seed += 1) {
        const puzzle = makeVerbalPuzzle(difficulty, seed * 137);
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.prompt.length).toBeGreaterThan(10);
        expect(puzzle.question.length).toBeGreaterThan(5);
        expect(puzzle.explanation.length).toBeGreaterThan(10);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeVerbalPuzzle(4, 7821)).toEqual(makeVerbalPuzzle(4, 7821));
  });
  it("covers all five verbal skill types across the item bank", () => {
    const skills = new Set(Array.from({ length: 100 }, (_, seed) => makeVerbalPuzzle(3, (seed + 1) * 7919).skill));
    expect(skills).toEqual(new Set(["vocabulary", "antonym", "analogy", "relationship", "comprehension"]));
  });
});


describe("abstract intelligence generator", () => {
 it("creates four distinct choices including the answer at all five levels", () => {
  for (const difficulty of [1,2,3,4,5] as const) for (let seed=1;seed<=25;seed+=1) {
   const puzzle=makeAbstractPuzzle(difficulty,seed*7919);
   expect(puzzle.sequence.length).toBeGreaterThanOrEqual(2);
   expect(puzzle.choices).toHaveLength(4);
   expect(new Set(puzzle.choices).size).toBe(4);
   expect(puzzle.choices).toContain(puzzle.answer);
   expect(puzzle.rule.length).toBeGreaterThan(20);
  }
 });
 it("is deterministic for a fixed seed",()=>{expect(makeAbstractPuzzle(5,8123)).toEqual(makeAbstractPuzzle(5,8123));});
 it("covers several abstract pattern families",()=>{
  const categories=new Set([1,2,3,4,5].map(level=>makeAbstractPuzzle(level as 1|2|3|4|5,4).patternType));
  expect(categories.size).toBeGreaterThanOrEqual(4);
 });
});

describe("processing speed generator", () => {
  it("creates four unique choices including the correct response at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 25; seed += 1) {
        const puzzle = makeProcessingSpeedPuzzle(difficulty, seed * 7919);
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.stimulus.length).toBeGreaterThan(0);
        expect(puzzle.explanation.length).toBeGreaterThan(10);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeProcessingSpeedPuzzle(5, 9142)).toEqual(makeProcessingSpeedPuzzle(5, 9142));
  });
  it("covers all five task formats", () => {
    const tasks = new Set([1, 2, 3, 4, 5].map(level => makeProcessingSpeedPuzzle(level as 1|2|3|4|5, 20).taskType));
    expect(tasks.size).toBe(5);
  });
});

describe("attention intelligence generator", () => {
  it("creates four unique choices including the correct answer at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const puzzle = makeAttentionPuzzle(difficulty, seed * 7919);
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.stimulus.length).toBeGreaterThan(0);
        expect(puzzle.explanation.length).toBeGreaterThan(10);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeAttentionPuzzle(5, 7612)).toEqual(makeAttentionPuzzle(5, 7612));
  });
  it("covers all five attention task types", () => {
    const types = new Set([1, 2, 3, 4, 5].map(level => makeAttentionPuzzle(level as 1|2|3|4|5, 42).taskType));
    expect(types.size).toBe(5);
  });
  it("keeps visual-tracking answers within the numbered 5 by 5 grid", () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const puzzle = makeAttentionPuzzle(4, seed);
      expect(Number(puzzle.answer)).toBeGreaterThanOrEqual(1);
      expect(Number(puzzle.answer)).toBeLessThanOrEqual(25);
    }
  });
});

describe("social and emotional reasoning generator", () => {
  it("creates four unique choices including the supported answer at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const puzzle = makeSocialEmotionalPuzzle(difficulty, 3100 + difficulty);
      expect(puzzle.choices).toHaveLength(4);
      expect(new Set(puzzle.choices).size).toBe(4);
      expect(puzzle.choices).toContain(puzzle.answer);
      expect(puzzle.scenario.length).toBeGreaterThan(40);
      expect(puzzle.question.length).toBeGreaterThan(10);
      expect(puzzle.explanation.length).toBeGreaterThan(20);
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeSocialEmotionalPuzzle(3, 8412)).toEqual(makeSocialEmotionalPuzzle(3, 8412));
  });
  it("covers all five scenario skills across difficulty levels", () => {
    const skills = new Set([1, 2, 3, 4, 5].map(level => makeSocialEmotionalPuzzle(level as 1|2|3|4|5, 12).taskType));
    expect(skills.size).toBe(5);
  });
});


describe("creative intelligence generator", () => {
  it("creates four unique choices including the best constraint-fitting answer at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 20; seed += 1) {
        const puzzle = makeCreativePuzzle(difficulty, seed * 3571);
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.brief.length).toBeGreaterThan(20);
        expect(puzzle.prompt.length).toBeGreaterThan(20);
        expect(puzzle.explanation.length).toBeGreaterThan(30);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeCreativePuzzle(4, 7821)).toEqual(makeCreativePuzzle(4, 7821));
  });
  it("covers all five creative reasoning skills across difficulty levels", () => {
    const skills = new Set([1, 2, 3, 4, 5].map(level => makeCreativePuzzle(level as 1|2|3|4|5, 37).taskType));
    expect(skills.size).toBe(5);
  });
});


describe("metacognitive intelligence generator", () => {
  it("creates four unique answers including the supported response at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 20; seed += 1) {
        const puzzle = makeMetacognitivePuzzle(difficulty, seed * 4001);
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.brief.length).toBeGreaterThan(25);
        expect(puzzle.prompt.length).toBeGreaterThan(20);
        expect(puzzle.explanation.length).toBeGreaterThan(30);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeMetacognitivePuzzle(5, 941)).toEqual(makeMetacognitivePuzzle(5, 941));
  });
  it("covers all five metacognitive skills across difficulty levels", () => {
    const skills = new Set([1, 2, 3, 4, 5].map(level => makeMetacognitivePuzzle(level as 1|2|3|4|5, 73).taskType));
    expect(skills.size).toBe(5);
  });
});

describe("confidence calibration helper", () => {
  it("returns null when no confidence ratings were recorded", () => {
    expect(calculateConfidenceBrierScore([{ correct: true, elapsedMs: 500, difficulty: 1, family: "sequence" }])).toBeNull();
  });
  it("scores accurate high confidence lower than inaccurate high confidence", () => {
    const accurate = calculateConfidenceBrierScore([
      { correct: true, elapsedMs: 500, difficulty: 1, family: "metacognitive", confidenceLevel: 4 },
      { correct: false, elapsedMs: 500, difficulty: 1, family: "metacognitive", confidenceLevel: 1 }
    ]);
    const overconfident = calculateConfidenceBrierScore([
      { correct: false, elapsedMs: 500, difficulty: 1, family: "metacognitive", confidenceLevel: 4 }
    ]);
    expect(accurate).toBeCloseTo(0.03125, 5);
    expect(overconfident).toBe(1);
  });
  it("returns a value between zero and one", () => {
    const score = calculateConfidenceBrierScore([
      { correct: true, elapsedMs: 800, difficulty: 2, family: "metacognitive", confidenceLevel: 3 },
      { correct: false, elapsedMs: 900, difficulty: 2, family: "metacognitive", confidenceLevel: 2 }
    ]);
    expect(score).not.toBeNull();
    expect(score as number).toBeGreaterThanOrEqual(0);
    expect(score as number).toBeLessThanOrEqual(1);
  });
});


describe("scientific and research intelligence generator", () => {
  it("creates four unique choices including the evidence-supported answer at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 25; seed += 1) {
        const puzzle = makeScientificResearchPuzzle(difficulty, seed * 5003);
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.scenario.length).toBeGreaterThan(35);
        expect(puzzle.question.length).toBeGreaterThan(20);
        expect(puzzle.explanation.length).toBeGreaterThan(30);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeScientificResearchPuzzle(5, 8217)).toEqual(makeScientificResearchPuzzle(5, 8217));
  });
  it("covers all five scientific and research skills across difficulty levels", () => {
    const skills = new Set([1, 2, 3, 4, 5].map(level => makeScientificResearchPuzzle(level as 1|2|3|4|5, 81).taskType));
    expect(skills.size).toBe(5);
  });
});


describe("decision intelligence generator", () => {
  it("creates four unique choices including the best-supported decision at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const puzzle = makeDecisionPuzzle(difficulty, seed * 6007);
        expect(puzzle.family).toBe("decision");
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.scenario.length).toBeGreaterThan(35);
        expect(puzzle.question.length).toBeGreaterThan(20);
        expect(puzzle.explanation.length).toBeGreaterThan(30);
      }
    }
  });
  it("is deterministic for a fixed seed", () => {
    expect(makeDecisionPuzzle(5, 7219)).toEqual(makeDecisionPuzzle(5, 7219));
  });
  it("covers all five decision-making skills across difficulty levels", () => {
    const skills = new Set([1, 2, 3, 4, 5].map(level => makeDecisionPuzzle(level as 1|2|3|4|5, 91).taskType));
    expect(skills.size).toBe(5);
  });
  it("uses an internally consistent exact-budget resource allocation", () => {
    let allocationChecked = false;
    for (let seed = 1; seed <= 50; seed += 1) {
      const puzzle = makeDecisionPuzzle(3, seed);
      if (puzzle.scenario.startsWith("A club has 12 budget units")) {
        expect(puzzle.answer).toBe("One printing pack, two refreshments packs and one transport pack.");
        expect(1 * 2 + 2 * 3 + 1 * 4).toBe(12);
        expect(puzzle.explanation).toContain("exactly 12 units");
        allocationChecked = true;
      }
    }
    expect(allocationChecked).toBe(true);
  });
  it("explains the expected-value comparison for probability decisions", () => {
    let probabilityChecked = false;
    for (let seed = 1; seed <= 50; seed += 1) {
      const puzzle = makeDecisionPuzzle(5, seed);
      if (puzzle.scenario.startsWith("Two independent systems")) {
        expect(puzzle.answer).toContain("90 expected points");
        expect(puzzle.explanation).toContain("A = 0.8 × 100 = 80");
        expect(puzzle.explanation).toContain("B = 0.6 × 150 = 90");
        probabilityChecked = true;
      }
    }
    expect(probabilityChecked).toBe(true);
  });
});


describe("systems intelligence generator", () => {
  it("creates four unique choices including the supported systems conclusion at every level", () => {
    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const puzzle = makeSystemsPuzzle(difficulty, seed * 7919);
        expect(puzzle.family).toBe("systems");
        expect(puzzle.choices).toHaveLength(4);
        expect(new Set(puzzle.choices).size).toBe(4);
        expect(puzzle.choices).toContain(puzzle.answer);
        expect(puzzle.scenario.length).toBeGreaterThan(45);
        expect(puzzle.question.length).toBeGreaterThan(20);
        expect(puzzle.explanation.length).toBeGreaterThan(35);
      }
    }
  });

  it("is deterministic for a fixed seed", () => {
    expect(makeSystemsPuzzle(5, 16381)).toEqual(makeSystemsPuzzle(5, 16381));
  });

  it("covers systems thinking, causal analysis, feedback, bottlenecks and dependencies", () => {
    const skills = new Set([1, 2, 3, 4, 5].map(level => makeSystemsPuzzle(level as 1 | 2 | 3 | 4 | 5, 777).taskType));
    expect([...skills]).toEqual([
      "systems-thinking",
      "causal-analysis",
      "feedback-loops",
      "bottleneck-analysis",
      "dependency-analysis"
    ]);
  });

  it("keeps the bottleneck calculation and feedback-loop labels aligned with each scenario", () => {
    let documentPipelineChecked = false;
    let repairPipelineChecked = false;
    let reinforcingChecked = false;
    let balancingChecked = false;
    for (let seed = 1; seed <= 100; seed += 1) {
      const bottleneck = makeSystemsPuzzle(4, seed);
      if (bottleneck.scenario.startsWith("A document pipeline")) {
        expect(bottleneck.answer).toBe("Verification, which limits the pipeline to 35 records per hour.");
        expect(bottleneck.explanation).toContain("35 records per hour");
        documentPipelineChecked = true;
      }
      if (bottleneck.scenario.startsWith("A repair team")) {
        expect(bottleneck.answer).toBe("Repair capacity, currently 9 devices per day.");
        expect(bottleneck.explanation).toContain("9 devices per day");
        repairPipelineChecked = true;
      }
      const feedback = makeSystemsPuzzle(3, seed);
      if (feedback.scenario.startsWith("A learning community")) {
        expect(feedback.answer).toContain("reinforcing loop");
        reinforcingChecked = true;
      }
      if (feedback.scenario.startsWith("A water tank")) {
        expect(feedback.answer).toContain("balancing loop");
        balancingChecked = true;
      }
    }
    expect(documentPipelineChecked && repairPipelineChecked && reinforcingChecked && balancingChecked).toBe(true);
  });

  it("keeps causal and dependency explanations tied to the stated evidence", () => {
    const causal = makeSystemsPuzzle(2, 5);
    expect(causal.taskType).toBe("causal-analysis");
    expect(causal.explanation).toMatch(/correlation|confounding/i);
    const dependencies = makeSystemsPuzzle(5, 5);
    expect(dependencies.taskType).toBe("dependency-analysis");
    expect(dependencies.explanation).toMatch(/prerequisite|dependency|independent/i);
  });
});
