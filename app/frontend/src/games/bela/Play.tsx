import { AdviceCue } from "./Guidance";
import { CoachList } from "./CoachList";
import { Screen } from "../../platform/Workspace";
import { Slot } from "./regions";
export function Play() {
  return (
    <>
      <Screen name="table">
        <div className="score-strip" id="score-strip"></div>
        <div className="workspace">
          <div className="play-column">
            <section className="panel board-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-kicker">CURRENT DEAL</span>
                  <h2 id="match-name">Your next move starts here</h2>
                </div>
                <span id="phase-badge" className="pill">
                  Ready to play
                </span>
              </div>
              <div className="table-rail">
                <section id="app-scoreline">
                  <Slot name="score" />
                </section>
                <div
                  id="table-contract"
                  className="table-contract"
                  hidden
                ></div>
                <button
                  id="table-inspector-open"
                  type="button"
                  className="button secondary"
                  aria-haspopup="dialog"
                  data-app-label="History"
                />
                <button
                  id="app-pause"
                  type="button"
                  className="button secondary"
                />
              </div>
              <div id="table-board" className="table-board">
                <div id="table-scene">
                  <Slot name="scene" />
                </div>
                <section className="panel hand-panel">
                  <div className="panel-heading">
                    <span id="turn-message" role="status">
                      Open a demo or start a new match.
                    </span>
                    <div>
                      <span className="section-kicker">ONLY YOUR CARDS</span>
                      <h2>
                        Your hand{" "}
                        <span id="hand-count" className="muted-count">
                          0 / 8
                        </span>
                      </h2>
                    </div>
                    <AdviceCue />
                    <span className="legend">
                      <span className="legal-dot"></span> Legal move
                    </span>
                    <button
                      type="button"
                      id="table-coach-open"
                      className="text-button"
                      aria-haspopup="dialog"
                      data-app-label="Coach"
                      hidden
                    />
                  </div>
                  <div id="my-hand" className="my-hand">
                    <Slot name="my-hand" />
                  </div>
                  <p id="hand-figures" hidden />
                  <div className="hand-note" id="hand-note">
                    Other players' unrevealed cards stay hidden.
                  </div>
                </section>
              </div>
              <div id="table-phase-controls" hidden></div>
            </section>

            <div className="small-metrics" id="small-metrics" hidden></div>
          </div>

          <aside className="input-column">
            <section id="app-inspector" aria-label="Game inspector">
              <div
                className="app-inspector-tabs"
                role="tablist"
                aria-label="Game inspector"
              >
                {[
                  ["advice", "Advice"],
                  ["scores", "Score"],
                  ["events", "Events"],
                ].map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    id={"inspector-tab-" + id}
                    role="tab"
                    data-inspector-tab={id}
                    aria-controls={"app-pane-" + id}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <section
                id="app-pane-advice"
                role="tabpanel"
                aria-labelledby="inspector-tab-advice"
                data-inspector-pane="advice"
              >
                <CoachList />
                <section
                  id="bot-controls"
                  className="panel bot-controls"
                  hidden
                >
                  <Slot name="bot-controls" />
                </section>
                <section className="panel input-panel">
                  <div
                    className="tab-bar"
                    role="tablist"
                    aria-label="Event type"
                  >
                    <button
                      id="tab-play"
                      className="tab active"
                      role="tab"
                      aria-selected="true"
                      data-tab="play"
                    >
                      Cards
                    </button>
                    <button
                      id="tab-meld"
                      className="tab"
                      role="tab"
                      aria-selected="false"
                      data-tab="meld"
                    >
                      Melds
                    </button>
                  </div>
                  <div id="input-play" className="input-body">
                    <div className="input-head">
                      <span id="actor-badge" className="avatar small">
                        —
                      </span>
                      <div>
                        <strong id="actor-name">Player to act</strong>
                        <p id="actor-detail">Open a match first.</p>
                      </div>
                    </div>
                    <div className="field-caption">SELECT THE PLAYED CARD</div>
                    <div id="play-picker" className="compact-picker">
                      <Slot name="play-picker" />
                    </div>
                    <div className="selection-line" id="selection-line">
                      No card selected.
                    </div>
                    <label className="checkbox-line">
                      <input type="checkbox" id="play-bela" /> Bela was
                      announced with this card
                    </label>
                    <button
                      id="submit-play"
                      className="button primary full"
                      disabled
                    >
                      Record move <span>→</span>
                    </button>
                    <p className="input-hint" id="play-hint">
                      Cards are sorted by suit, not by recommendation.
                    </p>
                    <div id="record-recent" hidden>
                      <span id="record-last" />
                      <button id="undo" className="undo-button" disabled>
                        ↶ Undo last event
                      </button>
                    </div>
                  </div>
                  <div id="input-meld" className="input-body" hidden>
                    <label>
                      Player
                      <select id="meld-player">
                        <option value="0">Player 0</option>
                        <option value="1">Player 1</option>
                        <option value="2">Player 2</option>
                        <option value="3">Player 3</option>
                      </select>
                    </label>
                    <label>
                      What is publicly known?
                      <select id="meld-type">
                        <option value="reveal">Revealed cards</option>
                        <option value="meld_value">Strongest meld value</option>
                        <option value="sequence_high">
                          Sequence high card
                        </option>
                        <option value="presence">Has / has no melds</option>
                        <option value="belot">Belot</option>
                      </select>
                    </label>
                    <div id="meld-fields"></div>
                    <Slot name="meld-cards" />
                    <button id="submit-meld" className="button secondary full">
                      Add information ＋
                    </button>
                    <div className="declaration-close">
                      <h3>Finish ordinary declarations</h3>
                      <p>
                        First record all revealed melds of the winning team.
                      </p>
                      <select
                        id="declaration-winner"
                        aria-label="Who won the meld contest"
                      >
                        <option value="none">No ordinary melds</option>
                        <option value="0">Team 0 · players 0 and 2</option>
                        <option value="1">Team 1 · players 1 and 3</option>
                      </select>
                      <button id="finish-melds" className="button primary full">
                        Confirm and start play →
                      </button>
                    </div>
                  </div>
                </section>
              </section>
              <section
                id="app-pane-scores"
                role="tabpanel"
                aria-labelledby="inspector-tab-scores"
                data-inspector-pane="scores"
              >
                <div id="scorebook-contract" />
                <button
                  className="button secondary"
                  id="scorebook-declarations"
                  type="button"
                  hidden
                />
                <section
                  id="live-scores"
                  className="panel live-scores"
                  hidden
                ></section>
              </section>
              <section
                id="app-pane-events"
                role="tabpanel"
                aria-labelledby="inspector-tab-events"
                data-inspector-pane="events"
              >
                <details className="panel recent-panel" open>
                  <summary>Recent events</summary>
                  <div className="mini-heading">
                    <button className="text-button" data-view="history">
                      All events ↗
                    </button>
                  </div>
                  <div id="recent-events"></div>
                </details>
                <button id="export" className="text-button" disabled>
                  Download archive ↓
                </button>
              </section>
            </section>
          </aside>
          <dialog id="table-inspector-sheet">
            <div className="dialog-heading">
              <h2 data-app-label="Table tools" />
              <button type="button" className="close-button">
                ×
              </button>
            </div>
          </dialog>
        </div>
        <div className="bottom-bar">
          <span id="save-status">
            <span className="status-dot"></span> Changes are saved automatically
          </span>
          <div>
            <button id="next-deal" className="button secondary" hidden>
              Next deal →
            </button>
          </div>
        </div>
      </Screen>
    </>
  );
}
