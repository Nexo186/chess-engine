interface WailsBindings {
  SavePGN?: (pgn: string) => Promise<string>;
}

function bindings(): WailsBindings | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { go?: { main?: { App?: WailsBindings } } }).go?.main?.App;
}

/**
 * Saves a PGN through the Wails backend when running as a desktop app,
 * and falls back to a normal file download in the browser.
 */
export async function savePGN(pgn: string): Promise<string | null> {
  const app = bindings();
  if (app?.SavePGN) {
    const path = await app.SavePGN(pgn);
    return path || null;
  }

  const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'chess-game.pgn';
  link.click();
  URL.revokeObjectURL(url);
  return 'chess-game.pgn';
}
