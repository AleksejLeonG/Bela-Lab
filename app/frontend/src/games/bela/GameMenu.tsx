export function GameMenu() {
  return (
    <>
      <section id="tools-nav" className="nav-tools">
        <h2 data-app-label="Tools" />
        <div className="nav-tools-items">
          <button className="nav-item" data-view="help">
            <span className="nav-icon">?</span> Rules and help
          </button>
          <details className="app-advanced-tools">
            <summary data-app-label="Advanced tools" />
            <button className="nav-item" data-view="advice">
              <span className="nav-icon">✧</span> Move advice
            </button>
            <button className="nav-item" data-view="trump">
              <span className="nav-icon">♣</span> Trump advice
            </button>
            <button className="nav-item" data-view="knowledge">
              <span className="nav-icon">◎</span> What we know
            </button>
            <button className="nav-item" data-view="history">
              <span className="nav-icon">↶</span> Event history
            </button>

            <button id="demo" className="sidebar-demo" type="button">
              Explore demo <span>↗</span>
            </button>
          </details>
        </div>
      </section>
      <button
        type="button"
        className="app-tools-toggle"
        aria-controls="tools-nav"
        aria-expanded="false"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 6h14M5 12h14M5 18h14" />
        </svg>
        <span data-app-label="Tools" />
      </button>
    </>
  );
}
export function SessionMenu() {
  return (
    <details id="session-menu">
      <summary>
        <svg
          className="session-icon"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M5 9l7 7 7-7" strokeLinecap="round" />
        </svg>
        <span id="app-session-context" />
        <span className="session-short" data-app-label="Session" />
      </summary>
      <div className="session-menu-items">
        <button id="new-match" className="button primary">
          <span>＋</span> New match
        </button>
        <div className="game-mode-bar" role="group" aria-label="Game mode">
          <button data-game-mode="bots" aria-pressed="false">
            Play against bots
          </button>
          <button data-game-mode="manual" aria-pressed="true">
            Manual input
          </button>
        </div>
        <button
          id="start-screen"
          type="button"
          className="text-button"
          data-app-label="Start screen"
        />
        <button id="edit-setup" className="text-button" hidden>
          Edit setup ↗
        </button>
        <button
          id="previous-trick"
          type="button"
          className="text-button"
          data-app-label="Previous trick"
          hidden
        />
      </div>
    </details>
  );
}
