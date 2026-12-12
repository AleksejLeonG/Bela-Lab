import { Card } from "./Cards";
import { chance, asPercent, summarize, useGuidance } from "./Guidance";

export function CoachList() {
  const g = useGuidance();
  if (!g?.active || g.forced || !g.moves.length) return null;
  const { title } = summarize(g);
  const t = g.deck.t;
  return (
    <div className="coach-list">
      <h3>{title}</h3>
      <p>
        {t(
          g.matchFocused
            ? "The percentages show your chance of winning the whole match on this deal."
            : g.making
              ? "Your team called trump. Each percentage estimates your chance of finishing this deal ahead."
              : "They called trump. Each percentage estimates your chance of stopping them this deal.",
        )}{" "}
        {t(
          g.matchFocused
            ? "Cards are ranked by the chance of winning now minus the chance of losing now."
            : g.contractFocused
              ? "Cards with higher chances come first."
              : "Cards are ranked by the expected points gap, so the first card can have lower odds.",
        )}
      </p>
      <ol>
        {g.moves.map((row) => {
          const value = chance(g, row);
          return (
            <li key={row.card}>
              <Card deck={g.deck} code={row.card} />
              <span>{g.label(row.card)}</span>
              <i aria-hidden="true">
                <i style={{ width: 100 * (value ?? 0) + "%" }} />
              </i>
              <strong>{value === null ? "—" : asPercent(value)}</strong>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
