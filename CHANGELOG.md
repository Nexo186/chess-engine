# Changelog

## v1.0.0 · 2026-12-13

First release of the Chess desktop app.

### Added

- Complete chess rules: castling, en passant, promotion, check, checkmate and stalemate
- Draw detection: threefold repetition, 50-move rule and insufficient material
- Built-in engine with Easy, Medium and Hard levels (iterative deepening, alpha-beta search,
  quiescence, null-move pruning, check extensions)
- Click or drag moves, legal-move hints, last-move and check highlights
- SAN move history with review navigation and keyboard shortcuts (arrow keys, Home/End)
- Hint button, captured-material tray and live evaluation bar
- Play as White or Black, undo, board flip, synthesized sound effects
- Native PGN export through a Wails save dialog
- Wails desktop shell (Go backend) that packages the React + TypeScript frontend

### Distribution

- Windows executable: `Chess.exe` (portable)
