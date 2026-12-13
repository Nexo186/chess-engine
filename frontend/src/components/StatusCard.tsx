import type { EngineInfo } from '../config';
import type { Status } from '../engine/status';
import type { Color } from '../engine/types';

interface StatusCardProps {
  status: Status;
  turn: Color;
  thinking: boolean;
  playerColor: Color;
  engineInfo: EngineInfo | null;
  reviewing: boolean;
  ply: number;
  totalPly: number;
}

function colorName(color: Color): string {
  return color === 'w' ? 'White' : 'Black';
}

export default function StatusCard({
  status,
  turn,
  thinking,
  playerColor,
  engineInfo,
  reviewing,
  ply,
  totalPly,
}: StatusCardProps) {
  let title: string;
  let detail: string;

  if (status.over) {
    if (status.winner) {
      title = status.winner === playerColor ? 'You win' : 'Engine wins';
      detail = status.reason ?? 'Checkmate';
    } else {
      title = 'Draw';
      detail = status.reason ?? 'Drawn position';
    }
  } else if (reviewing) {
    title = 'Reviewing';
    detail = `Move ${ply} of ${totalPly} · ${colorName(turn)} to move${status.check ? ' · Check' : ''}`;
  } else {
    title = turn === playerColor ? 'Your move' : 'Engine thinking';
    detail = `${colorName(turn)} to move${status.check ? ' · Check!' : ''}`;
  }

  return (
    <section className="card status-card" aria-live="polite">
      <div className="status-main">
        <span className={`turn-dot ${turn}`} />
        <span className={status.over ? 'result' : ''}>{title}</span>
        {thinking && !status.over && !reviewing && <span className="spinner" />}
      </div>
      <div className="status-sub">{detail}</div>
      {engineInfo && (
        <div className="engine-line">
          <span className="engine-eval">{engineInfo.evalLabel}</span>
          <span>depth {engineInfo.depth}</span>
          <span>{(engineInfo.nodes / 1000).toFixed(1)}k nodes</span>
          <span>{(engineInfo.timeMs / 1000).toFixed(2)}s</span>
        </div>
      )}
    </section>
  );
}
