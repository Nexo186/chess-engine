import { DIFFICULTY } from '../config';
import type { Difficulty } from '../config';
import type { Color } from '../engine/types';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];

interface ControlsProps {
  difficulty: Difficulty;
  onDifficulty: (difficulty: Difficulty) => void;
  playerColor: Color;
  onPlayerColor: (color: Color) => void;
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
  onHint: () => void;
  canUndo: boolean;
  hintDisabled: boolean;
  soundOn: boolean;
  onToggleSound: () => void;
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
      {muted ? (
        <path d="m22 9-6 6m0-6 6 6" />
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

export default function Controls({
  difficulty,
  onDifficulty,
  playerColor,
  onPlayerColor,
  onNewGame,
  onUndo,
  onFlip,
  onHint,
  canUndo,
  hintDisabled,
  soundOn,
  onToggleSound,
}: ControlsProps) {
  return (
    <section className="card controls">
      <div className="control-row">
        <span className="label">Difficulty</span>
        <div className="seg">
          {LEVELS.map(level => (
            <button
              key={level}
              className={difficulty === level ? 'active' : ''}
              onClick={() => onDifficulty(level)}
            >
              {DIFFICULTY[level].label}
            </button>
          ))}
        </div>
      </div>

      <div className="control-row">
        <span className="label">Play as</span>
        <div className="seg">
          <button className={playerColor === 'w' ? 'active' : ''} onClick={() => onPlayerColor('w')}>
            White
          </button>
          <button className={playerColor === 'b' ? 'active' : ''} onClick={() => onPlayerColor('b')}>
            Black
          </button>
        </div>
      </div>

      <div className="button-row">
        <button className="btn primary" onClick={onNewGame}>
          New game
        </button>
        <button className="btn" onClick={onUndo} disabled={!canUndo}>
          Undo
        </button>
      </div>

      <div className="button-row">
        <button className="btn" onClick={onHint} disabled={hintDisabled}>
          Hint
        </button>
        <button className="btn" onClick={onFlip}>
          Flip
        </button>
        <button
          className={`btn icon ${soundOn ? 'on' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Mute sounds' : 'Enable sounds'}
          title={soundOn ? 'Mute sounds' : 'Enable sounds'}
        >
          <SpeakerIcon muted={!soundOn} />
        </button>
      </div>
    </section>
  );
}
