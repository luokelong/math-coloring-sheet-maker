import type { DifficultyLevel, MathOperation } from '../types/print';

export interface ColorSlotSpec {
  slot: number;
  name: string;
  shortName: string;
  fillHex: string;
  answerTextHex: string;
  legendTextHex: string;
}

export const COLOR_SLOTS: ColorSlotSpec[] = [
  {
    slot: 0,
    name: 'Sky Blue',
    shortName: 'Sky Blue',
    fillHex: '#35BDF2',
    answerTextHex: '#0A3E59',
    legendTextHex: '#1593C9',
  },
  {
    slot: 1,
    name: 'Green',
    shortName: 'Green',
    fillHex: '#17944C',
    answerTextHex: '#FFFFFF',
    legendTextHex: '#137D40',
  },
  {
    slot: 2,
    name: 'Red',
    shortName: 'Red',
    fillHex: '#E0242A',
    answerTextHex: '#FFFFFF',
    legendTextHex: '#CC1D23',
  },
  {
    slot: 3,
    name: 'Yellow',
    shortName: 'Yellow',
    fillHex: '#F9DB18',
    answerTextHex: '#574200',
    legendTextHex: '#B88900',
  },
  {
    slot: 4,
    name: 'Lime',
    shortName: 'Lime',
    fillHex: '#8CC61E',
    answerTextHex: '#233804',
    legendTextHex: '#63910E',
  },
  {
    slot: 5,
    name: 'Orange',
    shortName: 'Orange',
    fillHex: '#F38E36',
    answerTextHex: '#4A2203',
    legendTextHex: '#CE6B14',
  },
  {
    slot: 6,
    name: 'Lavender',
    shortName: 'Lavender',
    fillHex: '#B9B3DC',
    answerTextHex: '#2B2452',
    legendTextHex: '#736BA3',
  },
  {
    slot: 7,
    name: 'Navy',
    shortName: 'Navy',
    fillHex: '#204B9B',
    answerTextHex: '#FFFFFF',
    legendTextHex: '#1B428C',
  },
];

export interface OperationOption {
  id: MathOperation;
  label: string;
  shortLabel: string;
  badge: string;
}

export const OPERATION_OPTIONS: OperationOption[] = [
  { id: 'mixed', label: 'Mixed (+ / -)', shortLabel: 'Mixed', badge: '+ / -' },
  { id: 'addition', label: 'Addition (+)', shortLabel: 'Add', badge: '+' },
  { id: 'subtraction', label: 'Subtraction (-)', shortLabel: 'Sub', badge: '-' },
  { id: 'multiplication', label: 'Multiplication (×)', shortLabel: 'Multiply', badge: '×' },
];

export interface DifficultyOption {
  id: DifficultyLevel;
  label: string;
  hint: string;
}

export const DIFFICULTY_OPTIONS: DifficultyOption[] = [
  { id: 'easy', label: 'Easy', hint: 'Ages 5–7' },
  { id: 'standard', label: 'Standard', hint: 'Ages 7–9' },
  { id: 'challenge', label: 'Challenge', hint: 'Ages 8–11' },
];

export interface LegendItem extends ColorSlotSpec {
  targetValue: number;
}

const TARGET_VALUES: Record<MathOperation, Record<DifficultyLevel, number[]>> = {
  mixed: {
    easy: [1, 2, 3, 4, 5, 6, 7, 8],
    standard: [4, 6, 8, 9, 11, 13, 15, 16],
    challenge: [12, 16, 20, 24, 28, 32, 36, 40],
  },
  addition: {
    easy: [2, 3, 4, 5, 6, 7, 8, 9],
    standard: [4, 6, 8, 9, 11, 13, 15, 16],
    challenge: [12, 16, 20, 24, 28, 32, 36, 40],
  },
  subtraction: {
    easy: [1, 2, 3, 4, 5, 6, 7, 8],
    standard: [4, 6, 8, 9, 11, 13, 15, 16],
    challenge: [12, 16, 20, 24, 28, 32, 36, 40],
  },
  multiplication: {
    easy: [4, 6, 8, 9, 10, 12, 15, 20],
    standard: [12, 16, 18, 24, 28, 36, 42, 48],
    challenge: [24, 30, 36, 45, 48, 54, 60, 72],
  },
};

function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildAdditionPool(target: number, difficulty: DifficultyLevel): string[] {
  const results: string[] = [];
  const minAddend = difficulty === 'challenge' ? 4 : difficulty === 'standard' ? 2 : 1;
  for (let a = minAddend; a <= target - minAddend; a += 1) {
    const b = target - a;
    if (b >= minAddend) {
      results.push(`${a}+${b}`);
    }
  }
  if (results.length === 0) {
    results.push(`${target}+0`, `0+${target}`);
  }
  return results;
}

function buildSubtractionPool(target: number, difficulty: DifficultyLevel): string[] {
  const results: string[] = [];
  const maxMinuend =
    difficulty === 'easy' ? 9 : difficulty === 'standard' ? 20 : 50;
  const minSubtrahend = difficulty === 'challenge' ? 3 : 1;

  for (let sub = minSubtrahend; target + sub <= maxMinuend; sub += 1) {
    const minuend = target + sub;
    results.push(`${minuend}-${sub}`);
  }

  // Ensure even high targets near the cap have varied subtraction options
  if (results.length < 3) {
    const fallbackCap = maxMinuend + 6;
    for (let sub = minSubtrahend; target + sub <= fallbackCap; sub += 1) {
      const expr = `${target + sub}-${sub}`;
      if (!results.includes(expr)) {
        results.push(expr);
      }
    }
  }

  return results;
}

function buildMultiplicationPool(target: number, difficulty: DifficultyLevel): string[] {
  const results: string[] = [];
  const minFactor = difficulty === 'easy' ? 2 : difficulty === 'standard' ? 2 : 3;
  const maxFactor = difficulty === 'easy' ? 6 : difficulty === 'standard' ? 9 : 12;

  for (let a = minFactor; a <= maxFactor; a += 1) {
    if (target % a === 0) {
      const b = target / a;
      if (b >= minFactor && b <= maxFactor) {
        results.push(`${a}×${b}`);
      }
    }
  }

  // Fallback for prime-square / limited-factor targets like 9 in easy mode
  if (results.length === 0) {
    results.push(`${target}×1`, `1×${target}`);
  } else if (results.length === 1 && difficulty === 'easy') {
    results.push(`${target}×1`);
  }

  return results;
}

function buildExpressionPool(
  target: number,
  operation: MathOperation,
  difficulty: DifficultyLevel
): string[] {
  if (operation === 'addition') {
    return buildAdditionPool(target, difficulty);
  }
  if (operation === 'subtraction') {
    return buildSubtractionPool(target, difficulty);
  }
  if (operation === 'multiplication') {
    return buildMultiplicationPool(target, difficulty);
  }
  // Mixed: combine addition and subtraction cleanly
  const addPool = target >= 2 ? buildAdditionPool(target, difficulty) : [];
  const subPool = buildSubtractionPool(target, difficulty);
  return [...addPool, ...subPool];
}

export function getLegendItems(
  operation: MathOperation,
  difficulty: DifficultyLevel
): LegendItem[] {
  const targets = TARGET_VALUES[operation][difficulty];
  return COLOR_SLOTS.map((slot, index) => ({
    ...slot,
    targetValue: targets[index],
  }));
}

export interface GeneratedRegionMath {
  expression: string;
  answer: number;
  colorSlot: number;
}

/**
 * Deterministically assigns verified math expressions to every region in a scene.
 * Avoids repeating identical equations across nearby regions of the same color slot.
 */
export function generateSceneMath(
  regionSpecs: ReadonlyArray<{ id: string; colorSlot: number }>,
  operation: MathOperation,
  difficulty: DifficultyLevel,
  seed: number
): Record<string, GeneratedRegionMath> {
  const legend = getLegendItems(operation, difficulty);
  const rng = createRng(
    seed * 2654435761 +
      operation.length * 97 +
      difficulty.length * 389 +
      regionSpecs.length * 17
  );

  // Pre-shuffle each slot's expression pool so repeats are spaced evenly
  const slotDecks: Record<number, { pool: string[]; cursor: number }> = {};
  for (let slot = 0; slot < 8; slot += 1) {
    const pool = [...buildExpressionPool(legend[slot].targetValue, operation, difficulty)];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    slotDecks[slot] = { pool, cursor: 0 };
  }

  const output: Record<string, GeneratedRegionMath> = {};
  for (const region of regionSpecs) {
    const safeSlot = Math.max(0, Math.min(7, region.colorSlot));
    const deck = slotDecks[safeSlot];
    const expression = deck.pool[deck.cursor % deck.pool.length];
    deck.cursor += 1;

    output[region.id] = {
      expression,
      answer: legend[safeSlot].targetValue,
      colorSlot: safeSlot,
    };
  }

  return output;
}

export function getDifficultySummary(
  operation: MathOperation,
  difficulty: DifficultyLevel
): string {
  const opLabel =
    OPERATION_OPTIONS.find((o) => o.id === operation)?.label ?? 'Mixed (+ / -)';
  const diffLabel =
    DIFFICULTY_OPTIONS.find((d) => d.id === difficulty)?.label ?? 'Easy';
  return `${opLabel} · ${diffLabel}`;
}
