import { Slot } from "./regions";
export function Dialogs() {
  return (
    <>
      <dialog id="setup-dialog">
        <form id="setup-form">
          <div className="dialog-heading">
            <div>
              <span className="section-kicker">DEAL SETUP</span>
              <h2 id="setup-title">New match</h2>
            </div>
            <button
              type="button"
              className="close-button"
              data-close="setup-dialog"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <div
            id="setup-error"
            className="form-error"
            role="alert"
            hidden
          ></div>
          <div className="form-grid">
            <label className="span-two">
              Match name
              <input
                id="setup-name"
                maxLength={200}
                required
                defaultValue="My match"
              />
            </label>
            <div
              id="setup-seats"
              className="setup-seats span-two"
              role="group"
              aria-label="Seats around the table"
            ></div>
            <label className="sr-only">
              Your seat
              <select id="setup-player" tabIndex={-1}>
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </label>
            <label>
              Dealer
              <select defaultValue="3" id="setup-dealer">
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </label>
            <label id="setup-caller-label">
              Caller
              <select id="setup-caller" required>
                <option value="" disabled>
                  Choose caller
                </option>
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </label>
            <label id="setup-trump-label">
              Trump
              <select id="setup-trump" required>
                <option value="" disabled>
                  Choose trump
                </option>
                <option value="H">♥ Hearts</option>
                <option value="S">♠ Spades</option>
                <option value="D">♦ Diamonds</option>
                <option value="C">♣ Clubs</option>
              </select>
            </label>
            <label>
              Team 0 score
              <input
                id="setup-score0"
                type="number"
                min="0"
                step="1"
                required
                defaultValue="0"
              />
            </label>
            <label>
              Team 1 score
              <input
                id="setup-score1"
                type="number"
                min="0"
                step="1"
                required
                defaultValue="0"
              />
            </label>
          </div>
          <div className="picker-heading">
            <strong id="setup-hand-title">First six cards</strong>
            <span id="setup-selected">0 / 8 selected</span>
          </div>
          <div id="setup-picker" className="large-picker">
            <Slot name="setup-picker" />
          </div>
          <p id="setup-hand-hint" className="input-hint">
            Enter only the six cards you can see before trump is called.
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button secondary"
              data-close="setup-dialog"
            >
              Cancel
            </button>
            <button
              id="setup-back"
              type="button"
              className="button secondary"
              hidden
            >
              Back to trump advice
            </button>
            <button type="submit" id="setup-submit" className="button primary">
              Open match →
            </button>
          </div>
        </form>
      </dialog>

      <dialog id="event-dialog">
        <form id="event-form">
          <div className="dialog-heading">
            <div>
              <span className="section-kicker">EDIT HISTORY</span>
              <h2 id="event-title">Correct event</h2>
            </div>
            <button
              type="button"
              className="close-button"
              data-close="event-dialog"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <div
            id="event-error"
            className="form-error"
            role="alert"
            hidden
          ></div>
          <div className="form-grid">
            <label>
              Event type
              <select id="edit-type">
                <option value="play">Played card</option>
                <option value="reveal">Revealed cards</option>
                <option value="presence">Has / has no melds</option>
                <option value="meld_value">Meld value</option>
                <option value="sequence_high">Sequence high card</option>
                <option value="finish_declarations">
                  Declarations finished
                </option>
                <option value="belot">Belot</option>
              </select>
            </label>
            <label id="edit-player-label">
              Player
              <select id="edit-player">
                <option>0</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </label>
          </div>
          <div id="edit-fields"></div>
          <Slot name="edit-cards" />
          <div className="dialog-actions">
            <button
              type="button"
              className="button secondary"
              data-close="event-dialog"
            >
              Cancel
            </button>
            <button type="submit" className="button primary">
              Validate and save →
            </button>
          </div>
        </form>
      </dialog>
      <dialog id="rules-dialog">
        <div className="dialog-heading">
          <h2>Agreed rules</h2>
          <button
            className="close-button"
            data-close="rules-dialog"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <pre id="rules-content"></pre>
      </dialog>
      <dialog id="legal-dialog" aria-labelledby="legal-title">
        <div className="dialog-heading">
          <h2 id="legal-title"></h2>
          <button
            type="button"
            className="close-button"
            data-close="legal-dialog"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <article className="legal-copy"></article>
      </dialog>
      <dialog id="status-dialog">
        <div className="dialog-heading">
          <h2>Project status (English)</h2>
          <button
            className="close-button"
            data-close="status-dialog"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <pre id="status-content"></pre>
      </dialog>
      <input
        type="file"
        id="import-file"
        accept=".json,application/json"
        hidden
      />
      <dialog
        id="declarations-dialog"
        aria-labelledby="declarations-dialog-title"
      >
        <div className="dialog-heading">
          <h2 id="declarations-dialog-title">Declarations</h2>
          <button
            type="button"
            className="close-button"
            data-close="declarations-dialog"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div id="declarations-dialog-content">
          <Slot name="declarations-dialog-content" />
        </div>
        <button
          type="button"
          className="button secondary full"
          data-close="declarations-dialog"
        >
          Back to game
        </button>
      </dialog>
      <dialog id="bot-dialog">
        <form id="bot-form">
          <div className="dialog-heading">
            <h2>New bot match</h2>
            <button
              type="button"
              className="close-button"
              data-close="bot-dialog"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          <label>
            Match name
            <input
              id="bot-name"
              maxLength={200}
              required
              defaultValue="Practice match"
            />
          </label>
          <label>
            Bot strategies
            <select id="bot-profile">
              <option value="mixed">Mixed styles · fixed for the match</option>
              <option value="tactical_v1">Tactical</option>
              <option value="counting_v1">Card counting</option>
              <option value="cautious_v1">Cautious</option>
              <option value="simple_v1">Basic</option>
              <option value="random_v1">Random legal play</option>
            </select>
          </label>
          <p>
            Play to 1000 points with a bot partner and two opponents. Your games
            are saved for analysis.
          </p>
          <button type="submit" className="button primary full">
            Deal cards and start
          </button>
        </form>
      </dialog>
      <div id="toast" className="toast" role="status" hidden></div>
    </>
  );
}
