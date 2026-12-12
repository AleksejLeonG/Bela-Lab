import type { Deck, Match, Bot, Suit } from "./model";
import { Card, SuitMark } from "./Cards";

export function Auction({ deck, bot: b }: { deck: Deck; bot: Bot }) {
  const { t, seat, suits } = deck;
  return (
    <div className="calling-stage">
      <span className="section-kicker">{t("TRUMP CALLING")}</span>
      <p className="calling-score">
        {t("Match total")}: {b.score.join(" – ")}
      </p>
      <h3>
        {b.caller !== null && b.trump
          ? seat(b.caller, 0) + " · " + suits[b.trump]
          : t("Calling position") + " " + b.position + " / 4"}
      </h3>
      <ol className="calling-sequence">
        {[1, 2, 3, 4].map((position) => {
          const player = (b.dealer + position) % 4,
            passed = b.passes.includes(player),
            called = player === b.caller,
            acting = player === b.calling_player;
          return (
            <li
              key={position}
              className={
                (acting ? "calling-active " : "") +
                (called ? "calling-called" : "")
              }
            >
              <span>{position}</span>
              <strong>
                {seat(player, 0)}
                {player === b.dealer ? " · " + t("Dealer") : ""}
              </strong>
              <small>
                {called && b.trump ? (
                  <>
                    <SuitMark suit={b.trump} /> {suits[b.trump]}
                  </>
                ) : passed ? (
                  t("Pass")
                ) : acting ? (
                  t("Calling now")
                ) : (
                  "—"
                )}
              </small>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface BotProps {
  deck: Deck;
  bot: Bot;
  match: Match;
}
export function Melds({
  deck,
  bot,
  match,
  dialog = false,
}: BotProps & { dialog?: boolean }) {
  const { t } = deck,
    d = bot.declarations;
  if (!d)
    return (
      <>
        {match.events
          .filter((e) => e.event.type === "presence")
          .map(({ event }) => (
            <p key={event.player}>
              {t("Player")} {event.player}:{" "}
              {t(event.has_meld ? "Has melds" : "No melds")}
            </p>
          ))}
      </>
    );
  return (
    <>
      <h3>{t("Declarations")}</h3>
      <div className="declaration-presence">
        {d.presence.map((p) => (
          <div key={p.player}>
            <strong>
              {t("Player")} {p.player}
              {p.player === 0 ? " · " + t("You") : ""}
            </strong>
            <span>{t(p.has_meld ? "Has melds" : "No melds")}</span>
          </div>
        ))}
      </div>
      <p className="declaration-award">
        {d.winning_team === null
          ? t("No ordinary melds")
          : t(
              d.winning_team === 0
                ? "Our team wins declarations"
                : "Opponents win declarations",
            )}{" "}
        · {match.awarded_melds.join(" – ")}
      </p>
      {d.reveals.map((r, i) => (
        <div key={i} className="declaration-reveal">
          <strong>
            {t("Player")} {r.player}
          </strong>
          {r.melds.map((meld, index) => (
            <div key={index}>
              <span>
                {t(meld.kind === "sequence" ? "Sequence" : "Four of a kind")} ·{" "}
                {meld.points} {t("points")} · {t("High card")}{" "}
                {deck.rank(meld.high)}
              </span>
              <div className="declaration-card-row">
                {meld.cards.map((code) => (
                  <Card key={code} deck={deck} code={code} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
      <p className="input-hint">
        {t(
          "Bela is announced automatically when the first trump king or queen is played while holding both.",
        )}
      </p>
      {dialog && (
        <div className="declarations-bela">
          <strong>{t("Bela")}</strong>
          <p>
            {match.bela_players.length
              ? match.bela_players
                  .map(
                    (player) =>
                      t("Player") + " " + player + " · 20 " + t("points"),
                  )
                  .join(", ")
              : t("Bela has not been announced.")}
          </p>
        </div>
      )}
    </>
  );
}

interface Calls {
  deck: Deck;
  bot: Bot;
  paused: boolean;
  toggle: () => void;
  call: (suit: Suit | null) => void;
  compare: () => void;
}
export function Calls({ deck, bot: b, paused, toggle, call, compare }: Calls) {
  const { t, suits } = deck;
  if (b.calling_player !== 0)
    return (
      <>
        <h2>{t(b.caller !== null ? "Trump called" : "Bots are calling")}</h2>
        <p>
          {t("Calling position")} {b.position} / 4
        </p>
        <p>{t("Your final two cards stay hidden until trump is called.")}</p>
        <button
          id="bot-pause"
          className="button secondary full"
          onClick={toggle}
        >
          {t(paused ? "Resume bots" : "Pause bots")}
        </button>
      </>
    );
  return (
    <section className="bot-trump-advice" aria-label={t("Trump advice")}>
      <div className="bot-trump-head">
        <span>{t("Trump advice")}</span>
        <strong>
          {b.suggestion ? t("Call") + " " + suits[b.suggestion] : t("Pass")}
        </strong>
        <button
          id="bot-trump-compare"
          type="button"
          className="button secondary"
          onClick={compare}
        >
          {t(b.forced ? "Compare suits" : "Compare call and pass")}
        </button>
      </div>
      <p className="trump-reason">
        {t(
          b.forced
            ? "As dealer, you must choose a suit."
            : "This suggestion uses your six visible cards and your place in the calling order.",
        )}
      </p>
      <div className="trump-ranked-choices">
        {b.rankings.map(({ suit }) => (
          <button
            key={suit}
            type="button"
            className={
              "trump-choice " +
              (suit === b.suggestion ? "trump-choice-recommended" : "")
            }
            data-bot-call={suit}
            onClick={() => call(suit)}
          >
            <SuitMark suit={suit} /> <span>{suits[suit]}</span>
          </button>
        ))}
        <button
          id="bot-pass"
          type="button"
          className={
            "button secondary " +
            (!b.suggestion && !b.forced ? "trump-choice-recommended" : "")
          }
          disabled={b.forced}
          onClick={() => call(null)}
        >
          {t(b.forced ? "Dealer must call" : "Pass")}
        </button>
      </div>
    </section>
  );
}
export function BotTools({
  deck,
  bot,
  match,
  playing,
}: BotProps & { playing: boolean }) {
  const { t } = deck;
  return (
    <>
      <details className="bot-declarations">
        <summary>
          {t("Declarations")} · {match.awarded_melds.join(" – ")}
        </summary>
        <Melds deck={deck} bot={bot} match={match} />
      </details>
      {playing && (
        <section
          id="bot-live-advice"
          className="bot-live-advice"
          aria-live="polite"
        />
      )}
      <p className="input-hint">
        {t(
          "Existing bot strategies run locally. They are not rated, and no paid service is used.",
        )}
      </p>
    </>
  );
}
