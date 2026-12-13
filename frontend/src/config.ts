export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyConfig {
  label: string;
  depth: number;
  timeMs: number;
  blunderChance: number;
}

export const DIFFICULTY: Record<Difficulty, DifficultyConfig> = {
  easy: { label: 'Easy', depth: 2, timeMs: 250, blunderChance: 0.3 },
  medium: { label: 'Medium', depth: 4, timeMs: 900, blunderChance: 0.05 },
  hard: { label: 'Hard', depth: 6, timeMs: 2000, blunderChance: 0 },
};

export interface EngineInfo {
  depth: number;
  nodes: number;
  timeMs: number;
  evalLabel: string;
}

const MATE_THRESHOLD = 90_000;

export function formatScore(score: number, forWhite: boolean): string {
  const value = forWhite ? score : -score;
  if (value > MATE_THRESHOLD) return `#${Math.max(1, Math.ceil((100_000 - value) / 2))}`;
  if (value < -MATE_THRESHOLD) return `-#${Math.max(1, Math.ceil((100_000 + value) / 2))}`;
  const pawns = value / 100;
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2)}`;
}
