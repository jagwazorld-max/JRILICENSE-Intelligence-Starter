import { describe, expect, it } from "vitest";
import {
  makeMatrixPuzzle,
  makeSequencePuzzle,
  makeSpatialPuzzle,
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
    expect(first.choices).toContain(first.target);
    expect(first.optionRotations[first.target]).toBe(first.rotation);
  });
});
