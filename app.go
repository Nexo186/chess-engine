package main

import (
	"context"
	"os"

	wruntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

// App is the Go backend of the chess desktop app.
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct.
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods.
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// SavePGN opens a native save dialog and writes the game to disk.
// It returns the chosen path, or "" when the user cancels.
func (a *App) SavePGN(pgn string) (string, error) {
	path, err := wruntime.SaveFileDialog(a.ctx, wruntime.SaveDialogOptions{
		Title:           "Save game as PGN",
		DefaultFilename: "chess-game.pgn",
		Filters: []wruntime.FileFilter{
			{DisplayName: "PGN files (*.pgn)", Pattern: "*.pgn"},
			{DisplayName: "All files (*.*)", Pattern: "*.*"},
		},
	})
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil
	}
	if err := os.WriteFile(path, []byte(pgn), 0o644); err != nil {
		return "", err
	}
	return path, nil
}
