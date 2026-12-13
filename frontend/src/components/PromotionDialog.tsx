import { useEffect } from 'react';
import type { Color, PieceType } from '../engine/types';
import { GLYPHS, PIECE_NAMES } from '../pieces';

const OPTIONS: PieceType[] = ['q', 'r', 'b', 'n'];

interface PromotionDialogProps {
  color: Color;
  onChoose: (type: PieceType) => void;
  onCancel: () => void;
}

export default function PromotionDialog({ color, onChoose, onCancel }: PromotionDialogProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="overlay" onClick={onCancel}>
      <div
        className="promo"
        role="dialog"
        aria-modal="true"
        aria-label="Choose a promotion piece"
        onClick={event => event.stopPropagation()}
      >
        <h3>Promote pawn</h3>
        <div className="promo-options">
          {OPTIONS.map(type => (
            <button
              key={type}
              autoFocus={type === 'q'}
              className={`promo-option glyph ${color}`}
              onClick={() => onChoose(type)}
              aria-label={`Promote to ${PIECE_NAMES[type]}`}
            >
              {GLYPHS[type]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
