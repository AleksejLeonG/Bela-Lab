import { Screen } from "../../platform/Workspace";
import { Slot } from "./regions";
export function Tools() {
  return (
    <>
      <Screen name="history">
        <div className="panel history-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">VERIFIABLE HISTORY</span>
              <h2>Every event has its place</h2>
              <p>
                Corrections revalidate all subsequent moves. Previous versions
                remain in the archive.
              </p>
            </div>
            <button id="insert-first" className="button secondary">
              ＋ Insert at start
            </button>
          </div>
          <div id="history-content"></div>
        </div>
        <section className="panel deal-history">
          <h2>Deals in this match</h2>
          <div id="deal-history"></div>
        </section>
      </Screen>
      <Screen name="help">
        <div className="help-grid">
          <section className="panel help-copy">
            <span className="section-kicker">MANUAL TRACKING</span>
            <h2>Record a game.</h2>
            <ol>
              <li>
                <strong>Set up the deal.</strong> Enter your starting hand,
                trump, dealer, caller and score.
              </li>
              <li>
                <strong>Record declarations.</strong> Enter spoken details and
                revealed cards, then confirm who won the meld contest.
              </li>
              <li>
                <strong>Track every move.</strong> Select the card played at the
                table. On your turn, you can also select a card from your hand.
              </li>
              <li>
                <strong>Correct and continue.</strong> History supports
                replacement, insertion and deletion. Every valid change is saved
                automatically.
              </li>
            </ol>
            <button id="open-rules" className="button primary">
              Read the agreed rules ↗
            </button>
          </section>
          <section className="panel help-copy">
            <span className="section-kicker">ABOUT THE ENGINE</span>
            <h2>Analysis settings.</h2>
            <p>
              Use the current card search and position-aware trump assessment.
              Other approaches are under Experimental settings.
            </p>
            <button
              id="open-project-status"
              className="button secondary"
              type="button"
            >
              Project status (English)
            </button>
            <details className="card-art-credit">
              <summary>Card artwork</summary>
              <p>
                Hungarian card faces use the traditional hearts, leaves, bells
                and acorns suits.
              </p>
            </details>
            <h3>Information used for advice.</h3>
            <p>
              Other players' unrevealed hands remain unknown. The engine checks
              whether a legal deal can explain the recorded history.
            </p>
            <p>
              Complex validation may reach its computation limit. The change
              then remains unconfirmed and the previous state is preserved.
            </p>
            <p>
              Move and trump advice estimate deal outcomes under explicit
              policies.
            </p>
            <div className="help-team">
              <strong>Team 0</strong> players 0 + 2 <span>·</span>{" "}
              <strong>Team 1</strong> players 1 + 3
            </div>
          </section>
          <section className="panel help-copy">
            <h2>About Bela Lab</h2>
            <p id="version-label"></p>
            <p>The release documents are available in English.</p>
            <p>
              <button
                className="button secondary"
                type="button"
                data-legal="terms"
              >
                Terms of Use
              </button>{" "}
              <button
                className="button secondary"
                type="button"
                data-legal="privacy"
              >
                Privacy Policy
              </button>{" "}
              <button
                className="button secondary"
                type="button"
                data-legal="notices"
              >
                Third-party notices
              </button>
            </p>
            <p>
              <a
                href="https://github.com/AleksejLeonG/Bela-Lab/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                Project support on GitHub
              </a>
            </p>
          </section>
        </div>
      </Screen>
      <Screen name="trump" label="Trump advice">
        <section id="predeal-panel" className="panel advice-controls" hidden>
          <span className="section-kicker">STEP 2 OF 3 · TRUMP DECISION</span>
          <h2 id="predeal-name"></h2>
          <p
            id="predeal-recommendation"
            className="predeal-recommendation"
            role="status"
          ></p>
          <p>
            Review the advice below. When trump has actually been called,
            continue to add your final two cards.
          </p>
          <p className="input-hint">
            This six-card draft stays in this browser. The full match is saved
            after you confirm the call and eight-card hand.
          </p>
          <div className="advice-actions">
            <button
              id="predeal-continue"
              type="button"
              className="button primary"
            >
              Trump has been called →
            </button>
            <button
              id="predeal-cancel"
              type="button"
              className="button secondary"
            >
              Cancel deal setup
            </button>
          </div>
        </section>
        <section className="panel advice-controls">
          <div className="panel-heading">
            <div>
              <span id="trump-setup-status" className="section-kicker">
                Recommended setup
              </span>
              <h2>Call or pass?</h2>
              <p id="trump-context">
                Select your six cards before picking up the talon. This tool is
                separate from the open match.
              </p>
            </div>
          </div>
          <p className="setup-description">
            The standard trump assessment uses your hand strength and calling
            position.
          </p>
          <div className="advice-settings">
            <label>
              Your seat
              <select id="trump-player">
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </label>
            <label>
              Dealer
              <select defaultValue="3" id="trump-dealer">
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </label>
          </div>
          <p id="trump-position" className="input-hint"></p>
          <details className="experimental-settings" id="trump-experimental">
            <summary>Experimental settings</summary>
            <p>
              Alternatives remain available for comparison. They have not earned
              a place in the recommended setup.
            </p>
            <label>
              <input id="trump-use-monte-carlo" type="checkbox" /> Use Monte
              Carlo trump advice
            </label>
            <div className="advice-settings">
              <label>
                Trials
                <input
                  id="trump-samples"
                  type="number"
                  min="1"
                  max="1000"
                  step="1"
                  defaultValue="128"
                />
              </label>
              <label>
                Time limit (seconds)
                <input
                  id="trump-seconds"
                  type="number"
                  min="0.1"
                  max="15"
                  step="0.1"
                  defaultValue="5"
                />
              </label>
              <label>
                Seed
                <input
                  id="trump-seed"
                  type="number"
                  min="0"
                  max="4294967295"
                  step="1"
                  defaultValue="42"
                />
              </label>
            </div>
            <label>
              <input id="trump-condition" type="checkbox" /> Assume earlier
              passers followed our calling heuristic
            </label>
            <p className="input-hint">
              Unchecked: earlier passes give no card deductions. After a
              simulated pass, later callers use the existing calling heuristic.
            </p>
          </details>
          <div className="picker-heading">
            <strong>Six visible cards</strong>
            <span id="trump-selected">0 / 6</span>
          </div>
          <div id="trump-picker" className="large-picker">
            <Slot name="trump-picker" />
          </div>
          <div className="dialog-actions">
            <button
              id="trump-start"
              type="button"
              className="button primary"
              disabled
            >
              Get trump advice
            </button>
          </div>
          <p id="trump-status" role="status"></p>
        </section>
        <div id="trump-results"></div>
      </Screen>
      <Screen name="knowledge" label="What we know">
        <div className="knowledge-toolbar">
          <p>Public facts, proven deductions and possible card owners.</p>
          <div>
            <label htmlFor="knowledge-suit">Suit</label>
            <select id="knowledge-suit">
              <option value="all">All suits</option>
              <option value="H">♥ Hearts</option>
              <option value="S">♠ Spades</option>
              <option value="D">♦ Diamonds</option>
              <option value="C">♣ Clubs</option>
            </select>
            <button
              id="refresh-knowledge"
              className="button secondary"
              type="button"
            >
              Refresh knowledge ↻
            </button>
          </div>
        </div>
        <div id="knowledge-content"></div>
      </Screen>
      <Screen name="advice" label="Move advice">
        <section className="panel advice-controls">
          <div className="panel-heading">
            <div>
              <span id="advice-setup-status" className="section-kicker">
                Recommended setup
              </span>
              <h2>Compare legal moves</h2>
              <p>
                Estimates under simulated play, with conservative uncertainty
                ranges.
              </p>
            </div>
          </div>
          <p className="setup-description">
            The current card search ranks legal moves by expected team points.
            Use Compare moves to start.
          </p>
          <button
            id="advice-reset"
            type="button"
            className="button secondary"
            hidden
          >
            Use recommended setup
          </button>
          <details className="experimental-settings" id="advice-experimental">
            <summary>Experimental settings</summary>
            <p>
              Alternatives remain available for comparison. They have not earned
              a place in the recommended setup.
            </p>
            <div className="advice-settings">
              <label htmlFor="advice-objective">
                Rank by
                <select defaultValue="automatic" id="advice-objective">
                  <option value="automatic">
                    Automatic · match-aware near the finish
                  </option>
                  <option value="point_difference">
                    Settled point difference
                  </option>
                  <option value="match_outcome">
                    Win or keep the match alive
                  </option>
                  <option value="contract_success">
                    Contract success / defence
                  </option>
                </select>
              </label>
              <label htmlFor="advice-policy">
                Simulated players
                <select defaultValue="mixed_match_v1" id="advice-policy">
                  <option value="mixed_match_v1">
                    Hidden five-strategy mix
                  </option>
                  <option value="random_v1">Random legal play</option>
                  <option value="simple_v1">Basic strategy</option>
                  <option value="cautious_v1">Cautious strategy</option>
                  <option value="counting_v1">Card-counting strategy</option>
                  <option value="tactical_v1">Tactical strategy</option>
                </select>
              </label>
              <label htmlFor="advice-samples">
                Shared trials
                <select defaultValue="128" id="advice-samples">
                  <option>64</option>
                  <option>128</option>
                  <option>256</option>
                  <option>512</option>
                  <option>1000</option>
                </select>
              </label>
              <label htmlFor="advice-seed">
                Random seed
                <input
                  id="advice-seed"
                  type="number"
                  defaultValue="42"
                  min="0"
                  max="4294967295"
                  step="1"
                />
              </label>
            </div>
            <div className="advice-settings">
              <label htmlFor="advice-self-policy">
                Your future play
                <select
                  defaultValue="direct_competent_mix_v1"
                  id="advice-self-policy"
                >
                  <option value="direct_competent_mix_v1">
                    Fixed player models
                  </option>
                  <option value="information_set_tree_v1">
                    Adaptive search tree (experimental)
                  </option>
                  <option value="learn_then_evaluate_v2">
                    Learn, then evaluate (experimental)
                  </option>
                </select>
              </label>
            </div>
            <p className="input-hint">
              The five levels describe intended sophistication, not measured
              playing strength. Strategy assignments are simulation assumptions,
              never known profiles of real players.
            </p>
            <p id="advice-model-note" className="input-hint"></p>
          </details>
          <div className="advice-actions">
            <button id="advice-start" className="button primary">
              Compare moves →
            </button>
            <button id="advice-cancel" className="button secondary" hidden>
              Stop analysis
            </button>
            <span className="input-hint">
              Up to 8 seconds. Game input stays available.
            </span>
          </div>
        </section>
        <div id="advice-content" aria-live="polite"></div>
        <p className="input-hint advice-footnote">
          The 95% ranges cover all displayed comparisons and allow stopping
          early. They cover sampling uncertainty, not mistakes in the input or
          differences between simulated players and real people. Unresolved does
          not mean equally good.
        </p>
      </Screen>
    </>
  );
}
