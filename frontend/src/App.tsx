import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Board from './components/Board';
import CapturedTray from './components/CapturedTray';
import Controls from './components/Controls';
import EvalBar from './components/EvalBar';
import MoveList from './components/MoveList';
import PromotionDialog from './components/PromotionDialog';
import StatusCard from './components/StatusCard';
import { DIFFICULTY, formatScore } from './config';
import type { Difficulty, EngineInfo } from './config';
import { clonePosition, findKing, generateLegalMoves, isInCheck, makeMove } from './engine/board';
import { evaluate, PIECE_VALUE } from './engine/eval';
import type { EngineRequest, EngineResponse } from './engine/protocol';
import { getStatus } from './engine/status';
import type { Color, Move, PieceType, Position } from './engine/types';
import { applyMove, buildPGN, newGame } from './game';
import type { Game } from './game';
import { usePersistentState } from './hooks/usePersistentState';
import { useSound } from './hooks/useSound';
import { savePGN } from './native';

type PendingKind = 'play' | 'hint';

export default function App() {
  const [playerColor, setPlayerColor] = useState<Color>('w');
  const [difficulty, setDifficulty] = usePersistentState<Difficulty>('chess.difficulty', 'medium');
  const [soundOn, setSoundOn] = usePersistentState<boolean>('chess.sound', true);
  const [flipped, setFlipped] = useState(false);
  const [game, setGame] = useState<Game>(newGame);
  const [selected, setSelected] = useState<number | null>(null);
  const [promotion, setPromotion] = useState<{ from: number; to: number } | null>(null);
  const [thinking, setThinking] = useState(false);
  const [engineInfo, setEngineInfo] = useState<EngineInfo | null>(null);
  const [viewPly, setViewPly] = useState<number | null>(null);
  const [hint, setHint] = useState<Move | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const requestRef = useRef(0);
  const pendingKindRef = useRef<PendingKind>('play');
  const gameRef = useRef(game);
  const playSound = useSound(soundOn);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  const lastPly = game.positions.length - 1;
  const ply = viewPly === null ? lastPly : Math.min(viewPly, lastPly);
  const position = game.positions[ply];
  const livePosition = game.positions[lastPly];
  const reviewing = ply !== lastPly;

  const legalMoves = useMemo(() => generateLegalMoves(position), [position]);
  const status = useMemo(
    () => getStatus(position, game.positions.slice(0, ply + 1), legalMoves),
    [position, game.positions, ply, legalMoves],
  );
  const liveLegalMoves = useMemo(
    () => (reviewing ? generateLegalMoves(livePosition) : legalMoves),
    [reviewing, livePosition, legalMoves],
  );
  const liveStatus = useMemo(
    () => (reviewing ? getStatus(livePosition, game.positions, liveLegalMoves) : status),
    [reviewing, livePosition, game.positions, liveLegalMoves, status],
  );

  const lastMove = ply > 0 ? game.moves[ply - 1] : null;
  const checkSquare = status.check ? findKing(position.board, position.turn) : null;
  const playerTurn = !reviewing && !liveStatus.over && livePosition.turn === playerColor;
  const staticEval = useMemo(() => evaluate(position), [position]);

  const captured = useMemo(() => {
    const byWhite: PieceType[] = [];
    const byBlack: PieceType[] = [];
    let whiteValue = 0;
    let blackValue = 0;

    for (let i = 0; i < ply; i++) {
      const before = game.positions[i];
      const move = game.moves[i];
      if (move.castle) continue;
      const piece = move.enPassant
        ? before.board[move.to + (before.turn === 'w' ? 8 : -8)]
        : before.board[move.to];
      if (!piece) continue;
      if (before.turn === 'w') {
        byWhite.push(piece.type);
        whiteValue += PIECE_VALUE[piece.type];
      } else {
        byBlack.push(piece.type);
        blackValue += PIECE_VALUE[piece.type];
      }
    }

    return { byWhite, byBlack, advantage: whiteValue - blackValue };
  }, [game, ply]);

  const announceMove = useCallback(
    (before: Position, move: Move) => {
      const next = clonePosition(before);
      makeMove(next, move);
      const check = isInCheck(next, next.turn);
      const replies = generateLegalMoves(next);
      const capture = !!move.enPassant || before.board[move.to] !== null;
      playSound(replies.length === 0 ? 'end' : check ? 'check' : capture ? 'capture' : 'move');
    },
    [playSound],
  );

  useEffect(() => {
    const worker = new Worker(new URL('./engine/worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<EngineResponse>) => {
      const data = event.data;
      if (data.id !== requestRef.current) return;
      setThinking(false);
      const move = data.move;
      if (!move) return;

      if (pendingKindRef.current === 'hint') {
        setHint(move);
        return;
      }

      const engineColor: Color = playerColor === 'w' ? 'b' : 'w';
      setEngineInfo({
        depth: data.depth,
        nodes: data.nodes,
        timeMs: data.timeMs,
        evalLabel: formatScore(data.score, engineColor === 'w'),
      });

      const before = gameRef.current.positions[gameRef.current.positions.length - 1];
      announceMove(before, move);

      setGame(current => {
        const latest = current.positions[current.positions.length - 1];
        const legal = generateLegalMoves(latest);
        const match = legal.find(
          candidate =>
            candidate.from === move.from &&
            candidate.to === move.to &&
            candidate.promotion === move.promotion,
        );
        return match ? applyMove(current, match) : current;
      });
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [playerColor, announceMove]);

  useEffect(() => {
    if (liveStatus.over || livePosition.turn === playerColor) return;
    const worker = workerRef.current;
    if (!worker) return;

    const config = DIFFICULTY[difficulty];
    const id = ++requestRef.current;
    pendingKindRef.current = 'play';
    setThinking(true);
    const request: EngineRequest = {
      id,
      position: livePosition,
      maxDepth: config.depth,
      timeMs: config.timeMs,
      blunderChance: config.blunderChance,
    };
    worker.postMessage(request);
  }, [livePosition, liveStatus.over, playerColor, difficulty]);

  const commit = useCallback(
    (move: Move) => {
      requestRef.current++;
      setThinking(false);
      const before = gameRef.current.positions[gameRef.current.positions.length - 1];
      announceMove(before, move);
      setGame(current => applyMove(current, move));
      setSelected(null);
      setPromotion(null);
      setHint(null);
    },
    [announceMove],
  );

  const startNewGame = useCallback((color: Color) => {
    requestRef.current++;
    setThinking(false);
    setEngineInfo(null);
    setSelected(null);
    setPromotion(null);
    setHint(null);
    setViewPly(null);
    setGame(newGame());
    setPlayerColor(color);
    setFlipped(color === 'b');
  }, []);

  const changePlayerColor = useCallback(
    (color: Color) => {
      if (color !== playerColor) startNewGame(color);
    },
    [playerColor, startNewGame],
  );

  const undo = useCallback(() => {
    requestRef.current++;
    setThinking(false);
    setEngineInfo(null);
    setSelected(null);
    setPromotion(null);
    setHint(null);
    setViewPly(null);
    setGame(current => {
      if (current.moves.length === 0) return current;
      const latest = current.positions[current.positions.length - 1];
      const drop = latest.turn === playerColor && current.moves.length >= 2 ? 2 : 1;
      return {
        positions: current.positions.slice(0, -drop),
        moves: current.moves.slice(0, -drop),
        sans: current.sans.slice(0, -drop),
      };
    });
  }, [playerColor]);

  const goToPly = useCallback((target: number) => {
    const last = gameRef.current.positions.length - 1;
    const clamped = Math.max(0, Math.min(target, last));
    setViewPly(clamped === last ? null : clamped);
    setSelected(null);
  }, []);

  useEffect(() => {
    if (promotion) return;
    const onKey = (event: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      event.preventDefault();
      if (event.key === 'ArrowLeft') goToPly(ply - 1);
      else if (event.key === 'ArrowRight') goToPly(ply + 1);
      else if (event.key === 'Home') goToPly(0);
      else goToPly(game.positions.length - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goToPly, ply, game.positions.length, promotion]);

  const requestHint = useCallback(() => {
    if (!playerTurn || thinking) return;
    const worker = workerRef.current;
    if (!worker) return;

    const config = DIFFICULTY[difficulty];
    const id = ++requestRef.current;
    pendingKindRef.current = 'hint';
    setThinking(true);
    setHint(null);
    const request: EngineRequest = {
      id,
      position: livePosition,
      maxDepth: config.depth + 1,
      timeMs: Math.max(600, config.timeMs),
      blunderChance: 0,
    };
    worker.postMessage(request);
  }, [playerTurn, thinking, difficulty, livePosition]);

  const onSquareClick = useCallback(
    (sq: number) => {
      if (!playerTurn) return;
      const piece = position.board[sq];

      if (selected !== null && selected !== sq) {
        const candidates = legalMoves.filter(move => move.from === selected && move.to === sq);
        if (candidates.length > 0) {
          if (candidates[0].promotion) setPromotion({ from: selected, to: sq });
          else commit(candidates[0]);
          return;
        }
      }

      if (piece && piece.color === playerColor) {
        setSelected(current => (current === sq ? null : sq));
      } else {
        setSelected(null);
      }
    },
    [playerTurn, position, selected, legalMoves, playerColor, commit],
  );

  const onDropMove = useCallback(
    (from: number, to: number) => {
      if (!playerTurn) return;
      const candidates = legalMoves.filter(move => move.from === from && move.to === to);
      if (candidates.length === 0) return;
      if (candidates[0].promotion) setPromotion({ from, to });
      else commit(candidates[0]);
    },
    [playerTurn, legalMoves, commit],
  );

  const choosePromotion = useCallback(
    (type: PieceType) => {
      if (!promotion) return;
      const move = legalMoves.find(
        candidate =>
          candidate.from === promotion.from && candidate.to === promotion.to && candidate.promotion === type,
      );
      if (move) commit(move);
      else setPromotion(null);
    },
    [promotion, legalMoves, commit],
  );

  const exportPGN = useCallback(() => {
    const current = gameRef.current;
    if (current.moves.length === 0) return;

    const result = liveStatus.over
      ? liveStatus.winner
        ? liveStatus.winner === 'w'
          ? '1-0'
          : '0-1'
        : '1/2-1/2'
      : '*';
    const engineName = `Engine (${DIFFICULTY[difficulty].label})`;
    const pgn = buildPGN(current, {
      result,
      white: playerColor === 'w' ? 'Player' : engineName,
      black: playerColor === 'b' ? 'Player' : engineName,
    });
    void savePGN(pgn);
  }, [liveStatus, difficulty, playerColor]);

  const targets = useMemo(() => {
    const map = new Map<number, Move[]>();
    if (selected === null) return map;
    for (const move of legalMoves) {
      if (move.from !== selected) continue;
      const existing = map.get(move.to);
      if (existing) existing.push(move);
      else map.set(move.to, [move]);
    }
    return map;
  }, [selected, legalMoves]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">♞</span>
          <div>
            <h1>
              Chess <span className="version-pill">v{__APP_VERSION__}</span>
            </h1>
            <p className="subtitle">React · Vite · TypeScript engine</p>
          </div>
        </div>
        <span className="badge">
          <span className={`turn-dot ${position.turn}`} />
          {reviewing
            ? `Move ${ply} of ${lastPly}`
            : position.turn === 'w'
              ? 'White to move'
              : 'Black to move'}
        </span>
      </header>

      <main className="layout">
        <section className="board-panel">
          <CapturedTray
            capturedByWhite={captured.byWhite}
            capturedByBlack={captured.byBlack}
            whiteAdvantage={captured.advantage}
          />
          <div className="board-area">
            <EvalBar evalCp={staticEval} flipped={flipped} />
            <Board
              position={position}
              flipped={flipped}
              selected={selected}
              targets={targets}
              lastMove={lastMove}
              hintMove={reviewing ? null : hint}
              checkSquare={checkSquare}
              interactive={playerTurn}
              onSquareClick={onSquareClick}
              onDropMove={onDropMove}
            />
          </div>
        </section>

        <aside className="sidebar">
          <StatusCard
            status={status}
            turn={position.turn}
            thinking={thinking}
            playerColor={playerColor}
            engineInfo={engineInfo}
            reviewing={reviewing}
            ply={ply}
            totalPly={lastPly}
          />
          <Controls
            difficulty={difficulty}
            onDifficulty={setDifficulty}
            playerColor={playerColor}
            onPlayerColor={changePlayerColor}
            onNewGame={() => startNewGame(playerColor)}
            onUndo={undo}
            onFlip={() => setFlipped(value => !value)}
            onHint={requestHint}
            canUndo={game.moves.length > 0}
            hintDisabled={!playerTurn || thinking}
            soundOn={soundOn}
            onToggleSound={() => setSoundOn(value => !value)}
          />
          <MoveList sans={game.sans} ply={ply} onSelectPly={goToPly} onExport={exportPGN} />
        </aside>
      </main>

      {promotion && (
        <PromotionDialog
          color={playerColor}
          onChoose={choosePromotion}
          onCancel={() => setPromotion(null)}
        />
      )}
    </div>
  );
}
