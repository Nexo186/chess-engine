import { FILES, squareName } from '../engine/board';
import type { Move, Position } from '../engine/types';
import { GLYPHS, PIECE_NAMES } from '../pieces';

interface BoardProps {
  position: Position;
  flipped: boolean;
  selected: number | null;
  targets: Map<number, Move[]>;
  lastMove: Move | null;
  hintMove: Move | null;
  checkSquare: number | null;
  interactive: boolean;
  onSquareClick: (sq: number) => void;
  onDropMove: (from: number, to: number) => void;
}

export default function Board({
  position,
  flipped,
  selected,
  targets,
  lastMove,
  hintMove,
  checkSquare,
  interactive,
  onSquareClick,
  onDropMove,
}: BoardProps) {
  const squares = [];

  for (let i = 0; i < 64; i++) {
    const sq = flipped ? 63 - i : i;
    const row = sq >> 3;
    const file = sq & 7;
    const light = (row + file) % 2 === 0;
    const piece = position.board[sq];
    const destination = targets.get(sq);
    const isCapture =
      !!destination && (position.board[sq] !== null || destination.some(move => move.enPassant));
    const displayRow = i >> 3;
    const displayCol = i & 7;
    const canDrag = interactive && !!piece && piece.color === position.turn;

    const classes = ['sq', light ? 'light' : 'dark'];
    if (sq === selected) classes.push('selected');
    if (lastMove && (sq === lastMove.from || sq === lastMove.to)) classes.push('last');
    if (sq === checkSquare) classes.push('check');
    if (hintMove && sq === hintMove.from) classes.push('suggest-from');
    if (hintMove && sq === hintMove.to) classes.push('suggest-to');
    if (interactive) classes.push('interactive');

    const label = [
      squareName(sq),
      piece ? `${piece.color === 'w' ? 'white' : 'black'} ${PIECE_NAMES[piece.type]}` : null,
      destination ? 'legal move' : null,
    ]
      .filter(Boolean)
      .join(', ');

    squares.push(
      <div
        key={sq}
        role="gridcell"
        aria-label={label}
        className={classes.join(' ')}
        onClick={() => onSquareClick(sq)}
        onDragOver={event => {
          if (interactive) event.preventDefault();
        }}
        onDrop={event => {
          event.preventDefault();
          const raw = event.dataTransfer.getData('text/plain');
          if (!raw) return;
          const from = Number(raw);
          if (Number.isInteger(from) && from >= 0 && from < 64) onDropMove(from, sq);
        }}
      >
        {destination && <span className={isCapture ? 'hint capture' : 'hint'} />}
        {piece && (
          <span
            className={`piece glyph ${piece.color}`}
            draggable={canDrag}
            onDragStart={event => {
              event.dataTransfer.setData('text/plain', String(sq));
              event.dataTransfer.effectAllowed = 'move';
              if (selected !== sq) onSquareClick(sq);
            }}
          >
            {GLYPHS[piece.type]}
          </span>
        )}
        {displayRow === 7 && <span className="coord file">{FILES[file]}</span>}
        {displayCol === 0 && <span className="coord rank">{8 - row}</span>}
      </div>,
    );
  }

  return (
    <div className="board" role="grid" aria-label="Chess board">
      {squares}
    </div>
  );
}
