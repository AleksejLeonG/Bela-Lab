import type { Deck, Score, Match } from "./model";
import type { SavedMatch } from "../../platform/Library";
import { Card } from "./Cards";

export function Welcome({
  deck,
  latest,
  meta,
  resume,
  bots,
  manual,
  demo,
}: {
  deck: Deck;
  latest?: SavedMatch;
  meta: string;
  resume: () => void;
  bots: () => void;
  manual: () => void;
  demo: () => void;
}) {
  const { t } = deck;
  return (
    <div className="app-empty">
      <div className="welcome-fan" aria-hidden="true">
        {(["H_A", "S_Q", "C_K"] as const).map((code) => (
          <Card key={code} code={code} deck={deck} />
        ))}
      </div>
      <div className="welcome-actions">
        <h2>{t(latest ? "Welcome back" : "Play Bela")}</h2>
        {!latest && (
          <p className="welcome-intro">
            {t("Play a hand, see your odds and revisit every decision.")}
          </p>
        )}
        {latest && (
          <>
            <button
              id="app-resume"
              className="button primary"
              type="button"
              onClick={resume}
            >
              {t("Resume")} · {latest.name}
            </button>
            <p className="welcome-progress">{meta}</p>
          </>
        )}
        <button
          id="app-empty-new"
          className={"button " + (latest ? "secondary" : "primary")}
          type="button"
          onClick={bots}
        >
          {t("Play with bots")}
        </button>
        <button
          id="app-empty-manual"
          className="button secondary"
          type="button"
          onClick={manual}
        >
          {t("Track a real match")}
        </button>
        <button
          id="app-empty-demo"
          className="text-button"
          type="button"
          onClick={demo}
        >
          {t("Try the demo")}
        </button>
      </div>
    </div>
  );
}
export function ScoreRail({
  deck: { t },
  own,
  score,
  deal,
  context,
}: {
  deck: Deck;
  own: number;
  score: Score;
  deal: Score | null;
  context: string;
}) {
  const values = deal ?? score;
  return (
    <>
      <button
        id="scorebook-open"
        className="scorebook-trigger"
        type="button"
        aria-haspopup="dialog"
        title={t("Scorebook")}
      >
        <span className="score-label">
          {t(deal ? "This deal" : "Match total")}
        </span>
        <span>
          {t("Our team")} <strong>{values[own]}</strong>
        </span>
        <span>
          {t("Their team")} <strong>{values[1 - own]}</strong>
        </span>
        {deal && (
          <span className="match-total">
            {t("Match total")} {score[own]} – {score[1 - own]}
          </span>
        )}
        <span className="score-disclosure" aria-hidden="true">
          ⌄
        </span>
      </button>
      <span className="scoreline-context">{context}</span>
    </>
  );
}
export function Result({
  deck: { t },
  match,
  own,
  next,
  review,
  start,
}: {
  deck: Deck;
  match: Match;
  own: number;
  next: () => void;
  review: () => void;
  start: () => void;
}) {
  const finished = match.winner !== null,
    recorded = match.result?.recorded;
  return (
    <section className="app-result">
      <h2>
        {t(
          finished
            ? match.winner === own
              ? "You won the match"
              : "Opponents won the match"
            : "Deal complete",
        )}
      </h2>
      <span className="result-caption">{t("Match total")}</span>
      <div className="app-result-score">
        <div>
          <small>{t("Our team")}</small>
          <strong>{match.score[own]}</strong>
        </div>
        <div>
          <small>{t("Their team")}</small>
          <strong>{match.score[1 - own]}</strong>
        </div>
      </div>
      <p>
        {recorded
          ? t("Recorded this deal") +
            ": " +
            recorded[own] +
            " – " +
            recorded[1 - own]
          : t("Belot")}
      </p>
      <div className="app-result-actions">
        {finished ? (
          <button className="button primary" onClick={start}>
            {t("New match")}
          </button>
        ) : (
          <button id="bot-next" className="button primary full" onClick={next}>
            {t("Next deal")}
          </button>
        )}
        <button
          id="bot-review"
          className="button secondary full"
          onClick={review}
        >
          {t("Review this match")}
        </button>
      </div>
    </section>
  );
}
