import type { ReactNode } from "react";
function Preference({
  id,
  label,
  description,
  children,
}: {
  id: string;
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="preference-row">
      <div>
        <label htmlFor={id} data-app-label={label} />
        <p data-app-label={description} />
      </div>
      {children}
    </div>
  );
}
export function GameHeader() {
  return (
    <>
      <header className="page-header">
        <div>
          <h1 id="page-title">Live game</h1>
          <p id="page-subtitle">Your table, one move at a time.</p>
        </div>
        <div className="header-actions"></div>
      </header>
      <dialog id="app-settings">
        <div className="dialog-heading">
          <h2>Settings</h2>
          <button
            type="button"
            aria-label="Close"
            className="close-button"
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          >
            ×
          </button>
        </div>
        <div className="app-settings-body">
          <Preference
            id="suit-names-select"
            label="Suit names"
            description="Independent of the card artwork."
          >
            <select id="suit-names-select">
              <option value="standard">Hearts, Spades, Diamonds, Clubs</option>
              <option value="hungarian">Hearts, Leaves, Bells, Acorns</option>
            </select>
          </Preference>
          <Preference
            id="card-style-select"
            label="Card style"
            description="Choose the artwork used at the table."
          >
            <select id="card-style-select" aria-label="Card style">
              <option value="hungarian">Hungarian cards</option>
              <option value="standard">Standard cards</option>
            </select>
          </Preference>
          <Preference
            id="language-select"
            label="Language"
            description="Interface language."
          >
            <select id="language-select" aria-label="Language">
              <option value="en">English</option>
              <option value="hr">Hrvatski</option>
            </select>
          </Preference>
          <Preference
            id="theme-toggle"
            label="Appearance"
            description="Switch between light and dark."
          >
            <button
              id="theme-toggle"
              className="button secondary"
              type="button"
              aria-pressed="false"
            >
              Night mode
            </button>
          </Preference>
          <label className="inline-estimate-setting">
            <input id="inline-estimates" type="checkbox" />
            <span data-app-label="Show estimates under cards" />
          </label>
        </div>
      </dialog>
    </>
  );
}
