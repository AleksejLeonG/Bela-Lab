import { WorkspaceNavigation, Screen } from "./Workspace";
import type { ComponentType } from "react";
import { shell } from "./regions";

export interface GameModule {
  id: string;
  title: string;
  Play: ComponentType;
  Review: ComponentType;
  Tools: ComponentType;
  Dialogs: ComponentType;
  GameMenu: ComponentType;
  SessionMenu: ComponentType;
  GameHeader: ComponentType;
  start: () => void;
}

export function App({ game }: { game: GameModule }) {
  return (
    <>
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Game home">
          <span className="brand-mark">
            <img src="/favicon.svg" alt="" width="24" height="24" />
          </span>
          <span>
            {game.title}
            <span className="brand-sub">PLAY & ANALYSE</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <WorkspaceNavigation />
          <game.GameMenu />
        </nav>
        <div className="sidebar-bottom">
          <button
            type="button"
            className="app-settings-button"
            id="app-settings-open"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 17h16M8 4v6m8 4v6" />
            </svg>
            <span data-app-label="Settings" />
          </button>
        </div>
        <game.SessionMenu />
      </aside>

      <main>
        <game.GameHeader />
        <div id="error-banner" className="error-banner" role="alert" hidden>
          <span id="error-text"></span>
          <button
            id="resume-saved"
            className="button secondary"
            type="button"
            hidden
          >
            Resume saved match
          </button>
          <button id="dismiss-error" aria-label="Dismiss notification">
            ×
          </button>
        </div>

        <game.Play />
        <Screen name="saved">
          <div className="panel library-panel">
            <div className="panel-heading">
              <h2>Library</h2>
              <button id="import" className="button secondary">
                Import file ↑
              </button>
            </div>
            <div id="library-content">
              <shell.Slot name="library" />
            </div>
          </div>
        </Screen>
        <game.Tools />
        <Screen name="review">
          <div id="review-content">
            <game.Review />
          </div>
        </Screen>
        <footer className="app-footer">
          <span>{game.title}</span>
          <span>Private. Local. Yours.</span>
        </footer>
      </main>
      <game.Dialogs />
    </>
  );
}
