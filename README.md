# Chess

A complete chess game with a real engine, packaged as a **Wails** desktop app
(**Go** backend + **React 19 / Vite 8 / TypeScript** frontend).

The engine runs in a Web Worker, so the board stays responsive while it thinks.

## Features

- Full rules: legal move generation, castling, en passant, promotion, check, checkmate, stalemate
- Draw detection: threefold repetition, 50-move rule, insufficient material
- Engine opponent with three difficulty levels, iterative deepening and a time budget
- Click or drag pieces, legal-move hints, last-move and check highlights
- Move history in SAN, clickable review of any past position, keyboard navigation (arrow keys, Home/End)
- Hint button that asks the engine for your best move
- Captured material tray and a live evaluation bar
- Optional synthesized sound effects, persisted settings
- Play as White or Black, flip the board, undo
- Native **PGN export** through a Go save dialog (browser download when run in a browser)
- Accessible labels on the board, squares and dialogs

## Desktop requirements

- [Go](https://go.dev/dl/) 1.26+
- The [Wails CLI](https://wails.io/docs/gettingstarted/installation) v2 (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)
- Node.js 20+ and npm
- WebView2 runtime (preinstalled on Windows 10/11)

## Commands

```bash
npm --prefix frontend install   # frontend dependencies
wails dev                       # run the desktop app with hot reload
wails build                     # build the desktop binary into build/bin
```

Frontend-only workflow:

```bash
cd frontend
npm run dev       # browser dev server
npm test          # engine test suite (perft, SAN, status, search)
npm run build     # type-check and production build
npm run lint      # oxlint
```

## Layout

```
main.go / app.go       Wails entry point and Go backend (PGN save dialog)
wails.json             Wails project config
build/                 app icon and Windows resources
frontend/
  src/
    App.tsx            game orchestration and state
    game.ts            immutable game history helpers + PGN writer
    native.ts          Wails binding bridge with a browser fallback
    config.ts          difficulty levels and score formatting
    pieces.ts          piece glyphs and names
    sound.ts           WebAudio sound effects
    hooks/             persisted state, sound hook
    components/        board, controls, status, move list, promotion dialog, eval bar
    engine/            chess engine and tests
```

## Engine

The engine lives in `frontend/src/engine/` and is plain TypeScript with no dependencies.

| File | Purpose |
| --- | --- |
| `types.ts` | Board, move and position types |
| `board.ts` | FEN parsing, move generation, make/unmake, attack detection |
| `eval.ts` | Tapered evaluation: material, piece-square tables, pawn structure, passed pawns, rook files, bishop pair, king shield |
| `search.ts` | Iterative-deepening negamax with alpha-beta, quiescence, null-move pruning, check extensions, killer/history ordering |
| `san.ts` | Standard Algebraic Notation |
| `status.ts` | Checkmate, stalemate and draw detection |
| `worker.ts` | Runs the search off the main thread |

`npm test` covers perft on the starting position and four standard tactical positions,
SAN output, draw/checkmate detection, and search tactics (mate in one, winning a free queen).
