import type { Move, Position } from './types';

export interface EngineRequest {
  id: number;
  position: Position;
  maxDepth: number;
  timeMs: number;
  blunderChance: number;
}

export interface EngineResponse {
  id: number;
  move: Move | null;
  score: number;
  depth: number;
  nodes: number;
  timeMs: number;
}
