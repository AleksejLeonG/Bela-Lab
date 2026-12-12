import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { Hand, Table, isRed } from "./Cards";
import { selected, type Replay } from "./reviewModel";
import { DealSelect, Timeline, Moves } from "./Timeline";

function Notes({ r }: { r: Replay }) {
  const { frame, t } = selected(r),
    note = frame.feedback;
  return (
    <details id="review-notes" className="panel analysis-notes" open>
      <summary>
        {t("Review note")}
        {note.flagged ? " ⚑" : ""}
      </summary>
      <form id="review-note-form" className="review-note">
        <label className="checkbox-line">
          <input
            id="review-flag"
            type="checkbox"
            defaultChecked={note.flagged}
          />{" "}
          {t("Flag as suspicious")}
        </label>
        <label>
          {t("My preferred card")}
          <select id="review-alternative" defaultValue={note.alternative ?? ""}>
            <option value="">—</option>
            {frame.legal_cards.map((c) => (
              <option key={c} value={c}>
                {r.label(c)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("What looks wrong?")}
          <textarea
            id="review-note"
            rows={4}
            maxLength={4000}
            defaultValue={note.note}
          />
        </label>
        <button className="button primary" type="submit">
          {t("Save review note")}
        </button>
        <span id="review-note-status" role="status" />
      </form>
    </details>
  );
}
const tabs = {
  analysis: "Compare cards",
  summary: "Key decisions",
  moves: "Move list",
  notes: "My notes",
};
type Tab = keyof typeof tabs;
const ids = Object.keys(tabs) as Tab[];

function ReplayTable({ r, show }: { r: Replay; show: (tab: Tab) => void }) {
  const { deal, frame, own, t } = selected(r),
    pos = frame.position;
  return (
    <div className="analysis-play-column">
      <section className="panel analysis-table-panel">
        <div className="analysis-table-heading">
          <span className="pill">
            {t("Trick")} {frame.trick_number} / 8
          </span>
          <span>{t("Position before recorded move")}</span>
          <span className="pill live">
            {pos.next_player === own
              ? t("Your decision")
              : r.deck.seat(pos.next_player!, own)}
          </span>
        </div>
        <div id="review-table" className="table-board analysis-table">
          <div id="review-scene">
            <Table deck={r.deck} position={pos} setup={deal.setup} />
          </div>
          <section className="panel analysis-hand-panel">
            <div
              className={
                "analysis-hand-heading " +
                (pos.next_player === own ? "own-hand-turn" : "")
              }
            >
              <h3>{t("Your hand before this move")}</h3>
              <span>{frame.hand_before.length} / 8</span>
            </div>
            <div
              id="review-hand"
              className="analysis-hand"
              style={
                {
                  "--hand-count": Math.max(1, frame.hand_before.length),
                } as CSSProperties
              }
            >
              <Hand
                deck={r.deck}
                cards={frame.hand_before}
                legal={frame.legal_cards}
                selected={frame.played.card}
                canPlay={r.comparison}
                pick={r.choose}
                empty={t("You have played all your cards.")}
              />
            </div>
            <p id="review-hand-hint" className="input-hint">
              {t(
                r.comparison
                  ? "Choose a legal card to explore a possible line."
                  : "The table shows the position just before the recorded card was played.",
              )}
            </p>
          </section>
        </div>
        <div className="analysis-recorded">
          <span id="review-recorded-move" role="status">
            {t("Played by")}{" "}
            <strong>
              {r.deck.seat(frame.played.player, own)} ·{" "}
              {r.label(frame.played.card)}
              {frame.played.bela ? " · Bela" : ""}
            </strong>
            {r.quality && r.quality.kind !== "other" && (
              <>
                {" "}
                <span className="review-quality" data-quality={r.quality.kind}>
                  {t(r.quality.label)}
                </span>
              </>
            )}
          </span>
          <div className="review-recorded-actions">
            {r.comparison ? (
              <button
                id="review-compare"
                type="button"
                className="button secondary"
                onClick={() => show("analysis")}
              >
                {t("Compare cards")}
              </button>
            ) : (
              r.jump && (
                <button
                  id="review-jump-decision"
                  type="button"
                  className="button secondary"
                  onClick={r.decision}
                >
                  {t(
                    r.jump.backward
                      ? "My previous decision"
                      : "My next decision",
                  )}
                </button>
              )
            )}
            <button
              id="review-flag-toggle"
              className="text-button"
              onClick={() => show("notes")}
            >
              {frame.feedback.flagged
                ? "⚑ " + t("Flagged decision")
                : "⚐ " + t("Add a review note")}
            </button>
          </div>
        </div>
      </section>
      <Timeline r={r} />
    </div>
  );
}

export function Review({ r }: { r: Replay }) {
  const { deal, frame, own, team, t } = selected(r),
    { trump, caller, match_score } = deal.setup;
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>(r.comparison ? "analysis" : "summary");
  const available = ids.filter((id) => id !== "analysis" || r.comparison);
  function show(id: Tab) {
    flushSync(() => setTab(id));
    dialog.current?.showModal();
    document
      .getElementById(id === "notes" ? "review-note" : "review-tab-" + id)
      ?.focus({ preventScroll: true });
  }
  const coach = <section id="review-coach" className="panel review-coach" />;
  const panes = {
    summary: coach,
    analysis: (
      <aside
        id="review-engine"
        className="panel analysis-engine"
        aria-live="polite"
      />
    ),
    moves: <Moves r={r} />,
    notes: <Notes r={r} />,
  };
  return (
    <>
      <div className="analysis-toolbar">
        <div>
          <h2>{r.data.name}</h2>
        </div>
        <div className="analysis-open">
          <label>
            {t("Saved match")}
            <select
              id="review-match"
              defaultValue={r.data.match_id}
              onChange={(e) => r.open(e.target.value)}
            >
              {r.saved.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <details className="review-menu">
            <summary aria-label={t("Review tools")}>⋯</summary>
            <div className="review-menu-items">
              <button
                id="review-overview"
                className="button secondary"
                hidden={!frame}
                onClick={(event) => {
                  event.currentTarget.closest("details")!.open = false;
                  show("summary");
                }}
              >
                {t("Review overview")}
              </button>
              <button
                id="review-refresh"
                className="button secondary"
                onClick={() => r.open()}
              >
                {t("Reload review")}
              </button>
            </div>
          </details>
        </div>
      </div>
      <div className="analysis-score-strip">
        <div className="score-label">{t("Match total")}</div>
        <div>
          <span>{t("Our team")}</span>
          <strong>{match_score[team]}</strong>
        </div>
        <div>
          <span>{t("Their team")}</span>
          <strong>{match_score[1 - team]}</strong>
        </div>
        <div>
          <span>{t("Trump")}</span>
          <strong className={isRed(trump) ? "red" : ""}>
            {!r.deck.hungarian && { H: "♥", C: "♣", S: "♠", D: "♦" }[trump]}{" "}
            {r.deck.suits[trump]}
          </strong>
        </div>
        <div>
          <span>{t("Caller")}</span>
          <strong>{r.deck.seat(caller, own)}</strong>
        </div>
      </div>
      {!frame ? (
        <>
          {coach}
          <div className="panel analysis-no-moves">
            <h3>{t("No cards recorded in this deal yet.")}</h3>
            <p>
              {t(
                "Record moves in Live game, then return here to explore the decisions.",
              )}
            </p>
            <DealSelect r={r} />
            <button
              id="review-live"
              className="button secondary"
              onClick={r.live}
            >
              {t("Return to live game")}
            </button>
          </div>
        </>
      ) : (
        <div className="analysis-layout review-workspace">
          <ReplayTable r={r} show={show} />
          <dialog id="review-tools-sheet" ref={dialog}>
            <div className="dialog-heading">
              <h2>{t("Review tools")}</h2>
              <button
                type="button"
                className="close-button"
                aria-label={t("Close")}
                onClick={() => dialog.current?.close()}
              >
                ×
              </button>
            </div>
            <aside className="panel review-workbench">
              <div
                className="review-workbench-tabs"
                role="tablist"
                aria-label={t("Review tools")}
              >
                {ids.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={"review-tab-" + id}
                    data-review-tab={id}
                    aria-controls={"review-pane-" + id}
                    hidden={!available.includes(id)}
                    aria-selected={tab === id}
                    tabIndex={tab === id ? 0 : -1}
                    className={tab === id ? "active" : ""}
                    onClick={() => setTab(id)}
                    onKeyDown={(event) => {
                      const current = available.indexOf(id),
                        n = available.length;
                      const target = (
                        {
                          ArrowLeft: (current + n - 1) % n,
                          ArrowRight: (current + 1) % n,
                          Home: 0,
                          End: n - 1,
                        } as Record<string, number>
                      )[event.key];
                      if (target === undefined) return;
                      event.preventDefault();
                      setTab(available[target]);
                      document
                        .getElementById("review-tab-" + available[target])
                        ?.focus();
                    }}
                  >
                    {t(tabs[id])}
                  </button>
                ))}
              </div>
              {ids.map((id) => (
                <section
                  key={id}
                  id={"review-pane-" + id}
                  className="review-workbench-pane"
                  data-review-pane={id}
                  role="tabpanel"
                  aria-labelledby={"review-tab-" + id}
                  hidden={tab !== id}
                >
                  {panes[id]}
                </section>
              ))}
            </aside>
          </dialog>
        </div>
      )}
      {!!r.data.unreadable_logs && (
        <p>{t("Some advice logs could not be read.")}</p>
      )}
    </>
  );
}
