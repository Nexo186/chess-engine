import { PIECE_VALUE } from '../engine/eval';
import type { PieceType } from '../engine/types';
import { GLYPHS } from '../pieces';

interface CapturedTrayProps {
  capturedByWhite: PieceType[];
  capturedByBlack: PieceType[];
  whiteAdvantage: number;
}

function sortedByValue(pieces: PieceType[]): PieceType[] {
  return [...pieces].sort((a, b) => PIECE_VALUE[b] - PIECE_VALUE[a]);
}

export default function CapturedTray({
  capturedByWhite,
  capturedByBlack,
  whiteAdvantage,
}: CapturedTrayProps) {
  const byWhite = sortedByValue(capturedByWhite);
  const byBlack = sortedByValue(capturedByBlack);

  return (
    <div className="captures" aria-hidden="true">
      <span className="cap-group" title="Captured by White">
        <span className="cap-dot w" />
        {byWhite.map((type, index) => (
          <span key={index} className="cap-glyph glyph w">
            {GLYPHS[type]}
          </span>
        ))}
        {whiteAdvantage > 0 && <span className="cap-score">+{Math.round(whiteAdvantage / 100)}</span>}
      </span>
      <span className="cap-group" title="Captured by Black">
        <span className="cap-dot b" />
        {byBlack.map((type, index) => (
          <span key={index} className="cap-glyph glyph b">
            {GLYPHS[type]}
          </span>
        ))}
        {whiteAdvantage < 0 && <span className="cap-score">+{Math.round(-whiteAdvantage / 100)}</span>}
      </span>
    </div>
  );
}
