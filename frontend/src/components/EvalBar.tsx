interface EvalBarProps {
  /** Static evaluation in centipawns, from White's point of view. */
  evalCp: number;
  flipped: boolean;
}

const CLAMP = 1500;

export default function EvalBar({ evalCp, flipped }: EvalBarProps) {
  const clamped = Math.max(-CLAMP, Math.min(CLAMP, evalCp));
  const whiteShare = 100 / (1 + Math.exp(-clamped / 350));
  const bottomColor = flipped ? 'w' : 'b';
  const topColor = bottomColor === 'w' ? 'b' : 'w';
  const bottomShare = bottomColor === 'w' ? whiteShare : 100 - whiteShare;
  const label = `${evalCp >= 0 ? '+' : ''}${(evalCp / 100).toFixed(2)}`;

  return (
    <div className="eval-bar" title={`Static evaluation: ${label}`}>
      <div className={`eval-seg ${topColor}`} style={{ height: `${100 - bottomShare}%` }} />
      <div className={`eval-seg ${bottomColor}`} style={{ height: `${bottomShare}%` }} />
    </div>
  );
}
