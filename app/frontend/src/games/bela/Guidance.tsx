import { useSyncExternalStore } from "react";
import type { CardCode, Deck } from "./model";

export interface Estimate {
  card: CardCode;
  rank: number;
  success_probability?: number;
  our_match_win_probability?: number;
  not_separated_from_leader?: boolean;
}
export interface Guidance {
  deck: Deck;
  active: boolean;
  inline: boolean;
  running: boolean;
  error?: string;
  forced?: CardCode;
  moves: Estimate[];
  making: boolean;
  matchFocused: boolean;
  contractFocused: boolean;
  secured: boolean;
  exact: boolean;
  label: (card: CardCode) => string;
}
let snapshot: Guidance | null = null;
const subscribers = new Set<() => void>();
function subscribe(notify: () => void) {
  subscribers.add(notify);
  return () => {
    subscribers.delete(notify);
  };
}
const get = () => snapshot;
export const useGuidance = () => useSyncExternalStore(subscribe, get, get);
export function showGuidance(next: Guidance) {
  snapshot = next;
  subscribers.forEach((cb) => cb());
}

export function asPercent(n: number) {
  if (n > 0 && n < 0.005) return "<1%";
  if (n < 1 && n >= 0.995) return ">99%";
  return Math.round(100 * n) + "%";
}
export function chance(g: Guidance, row: Estimate) {
  const value = g.matchFocused
    ? row.our_match_win_probability
    : row.success_probability;
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1
    ? value
    : null;
}

export function summarize(g: Guidance) {
  const t = g.deck.t,
    leader = g.moves.find((m) => m.rank === 1);
  const metric = t(
    g.matchFocused
      ? "Chance to win the match this deal"
      : g.making
        ? "Chance to make our contract"
        : "Chance to stop their contract",
  );
  if (g.forced)
    return {
      title: t("Only legal play") + " · " + g.label(g.forced),
      caption: "",
    };
  if (!leader) {
    return {
      title: g.error
        ? t("Advice unavailable")
        : g.running
          ? t("Comparing your cards…")
          : t("No estimate yet"),
      caption: g.running ? t("You can play while we compare.") : "",
    };
  }
  const close = g.moves.filter(
    (m) => m.rank === 1 || m.not_separated_from_leader,
  );
  const odds = close.map((m) => chance(g, m)).filter((n) => n !== null);
  const low = asPercent(Math.min(...odds)),
    high = asPercent(Math.max(...odds));
  const percentage =
    odds.length === 0 ? "" : low === high ? low : low + "–" + high;
  const tied = close.length > 1;
  const title = tied
    ? t(
        close.every((m) => m.rank === 1) && g.exact
          ? "Tied for first"
          : "Several moves are close",
      )
    : t("Suggested play") + " · " + g.label(leader.card);
  let reason = g.matchFocused
    ? t("Balances winning now against losing now.")
    : g.contractFocused
      ? t("Favors the contract.")
      : t("Favors the final point margin.");
  if (tied)
    reason = t(
      close.length === g.moves.length
        ? "Too close to pick a winner."
        : "No clear favorite.",
    );
  if (g.secured && !g.matchFocused)
    reason = t("The callers have already made it.");
  else if (!g.exact && g.moves.every((row) => chance(g, row) === 0))
    reason = t("No wins in this sample.");
  return {
    title,
    caption: metric,
    percentage,
    reason,
    close: close.map((m) => m.card),
    tied,
  };
}

export function AdviceCue() {
  const g = useGuidance();
  if (!g?.active) return null;
  const { title, caption, percentage, reason } = summarize(g);
  return (
    <div className="advice-cue" role="status" aria-atomic="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-2.6 5.4L8 16l2.6-5.4z" fill="currentColor" />
      </svg>
      <div>
        <strong>{title}</strong>
        {reason && <span className="advice-reason">{reason}</span>}
      </div>
      {caption && (
        <div className="advice-metric">
          {percentage && <b>{percentage}</b>}
          <span id="advice-metric-name">{caption}</span>
        </div>
      )}
    </div>
  );
}
export function CardOdds({ code, legal }: { code: CardCode; legal: boolean }) {
  const g = useGuidance();
  if (!g?.active || !g.inline || g.forced || (!g.moves.length && !g.running))
    return null;
  const move = legal ? g.moves.find((m) => m.card === code) : undefined;
  const n = move ? chance(g, move) : null;
  const close = move && (move.rank === 1 || move.not_separated_from_leader);
  const preferred =
    close &&
    g.moves.filter((m) => m.rank === 1 || m.not_separated_from_leader)
      .length === 1;
  return (
    <div
      className="card-odds"
      id={"chance-" + code}
      data-choice={preferred ? "leader" : close ? "close" : "other"}
    >
      {n !== null ? (
        <>
          <strong>{asPercent(n)}</strong>
          <i aria-hidden="true">
            <i style={{ width: n * 100 + "%" }} />
          </i>
        </>
      ) : legal && g.running ? (
        <span className="odds-pending">…</span>
      ) : null}
    </div>
  );
}
