import { CardOdds } from "./Guidance";
import type { CardCode, Deck, Position, Setup, Rank, Suit } from "./model";
const icons = { H: "♥", S: "♠", D: "♦", C: "♣" };
const files = { H: "hearts", S: "leaves", D: "bells", C: "acorns" };
export const isRed = (suit: string) => suit === "H" || suit === "D";
export function SuitMark({ suit }: { suit: Suit }) {
  return (
    <>
      <span className="standard-suit" aria-hidden="true">
        {icons[suit]}
      </span>
      <img
        className="hungarian-suit"
        src={"/cards/" + files[suit] + ".svg"}
        alt=""
        aria-hidden="true"
      />
    </>
  );
}
interface CardProps {
  deck: Deck;
  code: CardCode;
  disabled?: boolean;
  selected?: boolean;
  legal?: boolean;
  table?: boolean;
  live?: boolean;
  pick?: (code: CardCode) => void;
}
export function Card({
  deck,
  code,
  disabled = true,
  selected,
  legal,
  table,
  live,
  pick,
}: CardProps) {
  const suit = code[0] as Suit,
    rank = code.slice(2) as Rank;
  const src = deck.illustrated
    ? "/cards/hungarian-illustrated/" + code + ".webp"
    : "/cards/hungarian/" + code + ".svg";
  const cls = [
    "playing-card",
    isRed(suit) && "red",
    selected && "selected",
    legal && "legal",
    table && "on-table",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type="button"
      className={cls}
      data-card={code}
      aria-describedby={
        live && legal ? "advice-metric-name chance-" + code : undefined
      }
      aria-label={deck.suits[suit] + " " + deck.rank(rank)}
      disabled={disabled}
      onClick={() => pick?.(code)}
    >
      <img
        className="hungarian-face"
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <span className="card-rank">{rank}</span>
      <span className="card-center">{icons[suit]}</span>
      <span className="card-bottom">{icons[suit]}</span>
    </button>
  );
}

export interface HandProps {
  deck: Deck;
  cards: CardCode[];
  legal: CardCode[];
  canPlay: boolean;
  selected?: CardCode;
  live?: boolean;
  bots?: boolean;
  hidden?: number;
  empty: string;
  pick: (code: CardCode) => void;
}
export function Hand({
  deck,
  cards,
  legal,
  canPlay,
  selected,
  live,
  bots,
  hidden = 0,
  empty,
  pick,
}: HandProps) {
  if (!cards.length && !hidden)
    return <div className="empty-hand">{empty}</div>;
  return (
    <>
      {cards.map((code) => {
        const available = legal.includes(code);
        const card = (
          <Card
            key={code}
            deck={deck}
            code={code}
            legal={available}
            live={live}
            disabled={!available || !canPlay}
            selected={selected === code}
            pick={pick}
          />
        );
        return bots || live ? (
          <div
            key={code}
            className={bots ? "bot-hand-card live-card" : "live-card"}
            data-bot-hand-card={bots ? code : undefined}
          >
            {card}
            {live && <CardOdds code={code} legal={available} />}
          </div>
        ) : (
          card
        );
      })}
      {Array.from({ length: hidden }, (_, index) => (
        <div className="bot-hand-card" key={index}>
          <div
            className="playing-card talon-card"
            role="img"
            aria-label={deck.t("Face-down card")}
          >
            <span aria-hidden="true">◆</span>
          </div>
        </div>
      ))}
    </>
  );
}
export interface PickerProps {
  deck: Deck;
  suits: Suit[];
  ranks: Rank[];
  selected: Set<CardCode>;
  disabled: (c: CardCode) => boolean;
  pick: (c: CardCode) => void;
}
export function Picker({
  deck,
  suits,
  ranks,
  selected,
  disabled,
  pick,
}: PickerProps) {
  return (
    <>
      {suits.map((suit) => (
        <div key={suit} className="suit-row">
          <span
            className={"suit-label " + (isRed(suit) ? "red" : "")}
            aria-label={deck.suits[suit]}
          >
            <SuitMark suit={suit} />
          </span>
          {ranks.map((rank) => {
            const code: CardCode = `${suit}_${rank}`;
            return (
              <button
                key={code}
                type="button"
                className={
                  "mini-card " +
                  (isRed(suit) ? "red " : "") +
                  (selected.has(code) ? "selected" : "")
                }
                data-card={code}
                aria-label={deck.suits[suit] + " " + rank}
                aria-pressed={selected.has(code)}
                disabled={disabled(code)}
                onClick={() => pick(code)}
              >
                {rank}
              </button>
            );
          })}
        </div>
      ))}
    </>
  );
}

const places = ["bottom", "right", "top", "left"];
export function Table({
  deck,
  position,
  setup,
  plays = position.trick.plays,
}: {
  deck: Deck;
  position: Position;
  setup: Setup;
  plays?: Position["trick"]["plays"];
}) {
  const own = setup.player;
  return (
    <>
      {places.map((place, offset) => {
        const player = (own + offset) % 4,
          count = position.remaining_counts[player];
        const flags = [
          count + " " + deck.t("cards"),
          setup.dealer === player && deck.t("dealer"),
          setup.caller === player && deck.t("caller"),
        ].filter(Boolean);
        return (
          <div
            key={place}
            className={
              "seat " +
              place +
              (position.next_player === player ? " on-turn" : "")
            }
          >
            {offset !== 0 && count > 0 && (
              <span className="seat-cards" aria-hidden="true">
                {Array.from({ length: Math.min(count, 8) }, (_, i) => (
                  <i key={i} />
                ))}
              </span>
            )}
            <span className="avatar" aria-hidden="true">
              {player}
            </span>
            <div className="seat-identity">
              <div className="seat-name">{deck.seat(player, own)}</div>
              <div className="seat-meta">{flags.join(" · ")}</div>
            </div>
          </div>
        );
      })}
      {plays.map(({ player, card }) => (
        <div
          key={card}
          className={"trick-card " + places[(player - own + 4) % 4]}
          data-trick-seat={player}
          role="group"
          aria-label={deck.seat(player, own)}
        >
          <Card deck={deck} code={card} table />
          <span className="trick-card-owner">{deck.seat(player, own)}</span>
        </div>
      ))}
    </>
  );
}
