import { selected, type Replay } from "./reviewModel";
export function DealSelect({ r }: { r: Replay }) {
  const { t } = r.deck;
  return (
    <label>
      {t("Deal")}
      <select
        id="review-deal"
        defaultValue={r.dealIndex}
        onChange={(event) => r.deal(Number(event.target.value))}
      >
        {r.data.deals.map((d, i) => (
          <option key={i} value={i}>
            {d.number} · {t("Match total")} {d.score.join(" – ")}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Timeline({ r }: { r: Replay }) {
  const { frames, frame, deal, own, t } = selected(r);
  const tricks = Array.from(new Set(frames.map((f) => f.trick_number)));
  return (
    <section className="panel analysis-timeline">
      <div className="review-controls">
        <button
          id="review-prev"
          className="button secondary"
          disabled={r.index === 0}
          onClick={() => r.go(r.index - 1)}
        >
          ← {t("Previous move")}
        </button>
        <button
          id="review-next"
          className="button secondary"
          disabled={r.index === frames.length - 1}
          onClick={() => r.go(r.index + 1)}
        >
          {t("Next move")} →
        </button>
      </div>
      <div className="analysis-timeline-heading">
        <button
          id="review-next-decision"
          className="button secondary"
          hidden={!r.jump || !r.comparison}
          onClick={r.decision}
        >
          {t("Your next decision")} →
        </button>
        <h3>{t("Deal timeline")}</h3>
        <DealSelect r={r} />
      </div>
      <div className="review-tricks">
        <span className="timeline-label">{t("Tricks")}</span>
        {tricks.map((n) => (
          <button
            key={n}
            className={
              "button secondary " +
              (n === frame.trick_number ? "is-current" : "")
            }
            aria-pressed={n === frame.trick_number}
            data-review-trick={n}
            data-critical={r.critical.includes(n) ? "true" : undefined}
            title={r.critical.includes(n) ? t("Review opportunity") : undefined}
            onClick={() => r.go(frames.findIndex((f) => f.trick_number === n))}
          >
            <span className="sr-only">{t("Trick")}</span> {n}
            {frames.some((f) => f.trick_number === n && f.feedback.flagged)
              ? " ⚑"
              : ""}
          </button>
        ))}
      </div>
      <p className="input-hint">
        {frame.trick_complete && (
          <>
            {t("After this move")}: {t("Trick winner")} ·{" "}
            {r.deck.seat(frame.trick.winner, own)} · {frame.trick.points}{" "}
            {t("card points")}.{" "}
          </>
        )}
        {deal.recorded && (
          <>
            {t("Final recorded deal points")}: {deal.recorded.join(" – ")} ·{" "}
            {t("Final match score")}: {deal.score.join(" – ")}
          </>
        )}
      </p>
    </section>
  );
}
export function Moves({ r }: { r: Replay }) {
  const { frames, frame, team, t } = selected(r);
  const pos = frame.position;
  return (
    <>
      <div className="analysis-public-summary">
        {(
          [
            ["Card points so far", pos.trick_points],
            ["Tricks", pos.trick_counts],
            ["Ordinary melds", pos.awarded_melds],
          ] as const
        ).map(([label, score]) => (
          <span key={label}>
            {t(label)}:{" "}
            <strong>
              {score[team]} – {score[1 - team]}
            </strong>
          </span>
        ))}
      </div>
      <select
        id="review-step"
        aria-label={t("Recorded move")}
        defaultValue={r.index}
        onChange={(event) => r.go(Number(event.target.value))}
      >
        {frames.map((f, i) => (
          <option value={i} key={i}>
            {t("Trick")} {f.trick_number} · {t("Player")} {f.played.player}:{" "}
            {r.label(f.played.card)}
            {f.feedback.flagged ? " ⚑" : ""}
          </option>
        ))}
      </select>
      <details className="analysis-all-moves" open>
        <summary>{t("All recorded moves")}</summary>
        <div className="analysis-move-list">
          {frames.map((f, i) => (
            <button
              key={i}
              className={"text-button " + (i === r.index ? "is-current" : "")}
              data-review-move={i}
              aria-current={i === r.index ? "step" : "false"}
              onClick={() => r.go(i)}
            >
              <span>{i + 1}.</span> {t("Player")} {f.played.player} ·{" "}
              {r.label(f.played.card)}
              {f.feedback.flagged ? " ⚑" : ""}
            </button>
          ))}
        </div>
      </details>
      <details className="panel analysis-public">
        <summary>{t("Public information at this position")}</summary>
        <p>{t("Only events already known at this decision are included.")}</p>
        <ol>
          {pos.events.map((event, i) => (
            <li key={i}>{r.describe(event)}</li>
          ))}
        </ol>
      </details>
    </>
  );
}
