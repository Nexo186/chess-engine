import { generateLegalMoves } from './board';
import type { EngineRequest, EngineResponse } from './protocol';
import { search } from './search';

interface WorkerScope {
  onmessage: ((event: MessageEvent<EngineRequest>) => void) | null;
  postMessage: (message: EngineResponse) => void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = event => {
  const { id, position, maxDepth, timeMs, blunderChance } = event.data;
  const result = search(position, maxDepth, timeMs);
  let move = result.move;

  if (move && blunderChance > 0 && Math.random() < blunderChance) {
    const legal = generateLegalMoves(position);
    if (legal.length > 0) move = legal[Math.floor(Math.random() * legal.length)];
  }

  scope.postMessage({
    id,
    move,
    score: result.score,
    depth: result.depth,
    nodes: result.nodes,
    timeMs: result.timeMs,
  });
};
