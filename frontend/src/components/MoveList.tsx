import { useEffect, useRef } from 'react';

interface MoveListProps {
  sans: string[];
  /** Currently viewed ply (0 = starting position). */
  ply: number;
  onSelectPly: (ply: number) => void;
  onExport: () => void;
}

export default function MoveList({ sans, ply, onSelectPly, onExport }: MoveListProps) {
  const scroller = useRef<HTMLDivElement | null>(null);
  const total = sans.length;

  useEffect(() => {
    const element = scroller.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [sans.length]);

  useEffect(() => {
    const list = scroller.current;
    if (!list) return;
    const current = list.querySelector<HTMLElement>('.move-san.current');
    if (!current) return;
    if (current.offsetTop < list.scrollTop) {
      list.scrollTop = current.offsetTop;
    } else if (current.offsetTop + current.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = current.offsetTop + current.offsetHeight - list.clientHeight;
    }
  }, [ply]);

  const rows: [string, string?][] = [];
  for (let i = 0; i < sans.length; i += 2) rows.push([sans[i], sans[i + 1]]);

  return (
    <section className="card moves-card">
      <div className="card-head">
        <span className="label">Moves</span>
        <div className="card-head-actions">
          {total > 0 && <span className="move-count">{Math.ceil(total / 2)}</span>}
          <button
            className="export-btn"
            onClick={onExport}
            disabled={total === 0}
            title="Save the game as a PGN file"
          >
            Export PGN
          </button>
        </div>
      </div>

      <div className="move-list" ref={scroller}>
        {rows.length === 0 && <p className="empty">No moves yet.</p>}
        {rows.map(([white, black], index) => {
          const whitePly = index * 2 + 1;
          const blackPly = index * 2 + 2;
          return (
            <div className="move-row" key={index}>
              <span className="move-no">{index + 1}.</span>
              <button
                className={`move-san ${ply === whitePly ? 'current' : ''}`}
                onClick={() => onSelectPly(whitePly)}
              >
                {white}
              </button>
              {black ? (
                <button
                  className={`move-san ${ply === blackPly ? 'current' : ''}`}
                  onClick={() => onSelectPly(blackPly)}
                >
                  {black}
                </button>
              ) : (
                <span className="move-san" />
              )}
            </div>
          );
        })}
      </div>

      <div className="move-nav">
        <button className="nav-btn" onClick={() => onSelectPly(0)} disabled={ply === 0} aria-label="Go to start">
          «
        </button>
        <button
          className="nav-btn"
          onClick={() => onSelectPly(ply - 1)}
          disabled={ply === 0}
          aria-label="Previous move"
        >
          ‹
        </button>
        <button
          className="nav-btn"
          onClick={() => onSelectPly(ply + 1)}
          disabled={ply >= total}
          aria-label="Next move"
        >
          ›
        </button>
        <button
          className="nav-btn"
          onClick={() => onSelectPly(total)}
          disabled={ply >= total}
          aria-label="Go to end"
        >
          »
        </button>
        <button
          className={`live-btn ${ply >= total ? 'live' : ''}`}
          onClick={() => onSelectPly(total)}
          disabled={ply >= total}
        >
          <span className="live-dot" /> Live
        </button>
      </div>
    </section>
  );
}
