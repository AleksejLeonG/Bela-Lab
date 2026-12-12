export type Translate = (key: string) => string;
export interface SavedMatch {
  id: string;
  name: string;
  mode: string;
  revision: number;
  deals: number;
  modified: number;
}
interface Progress {
  revision: number;
  score?: number[];
  tricks?: number;
  finished: boolean;
}
export interface LibraryProps {
  matches: SavedMatch[];
  progress: Record<string, Progress>;
  meta: (match: SavedMatch) => string;
  load: (id: string) => void;
  review: (id: string) => void;
  t: Translate;
  formatProgress: (progress: Progress) => string;
}
export function Library({
  matches,
  progress,
  meta,
  load,
  review,
  t,
  formatProgress,
}: LibraryProps) {
  function status(m: SavedMatch) {
    const p = progress[m.id];
    return p?.revision === m.revision ? p : undefined;
  }
  const latest = matches.find((m) => !status(m)?.finished);
  const rest = matches.filter((m) => m !== latest);
  if (!matches.length)
    return (
      <div className="empty-section">
        <h3>{t("No saved matches")}</h3>
        <p>{t("Start a match or import a player archive.")}</p>
      </div>
    );
  function actions(m: SavedMatch) {
    const done = status(m)?.finished;
    const resume = (
      <button
        type="button"
        className={"button " + (m === latest ? "primary" : "secondary")}
        data-load={m.id}
        onClick={() => load(m.id)}
      >
        {t("Continue")}
      </button>
    );
    const replay = (
      <button
        type="button"
        className={"button " + (done ? "primary" : "secondary")}
        data-review-match={m.id}
        onClick={() => review(m.id)}
      >
        {t("Review")}
      </button>
    );
    return (
      <div className="library-actions">
        {done ? replay : resume}
        {done ? resume : replay}
      </div>
    );
  }
  const current = latest && status(latest);
  return (
    <>
      {latest && (
        <section className="library-resume">
          <div>
            <h2>{latest.name}</h2>
            <p>
              {meta(latest)}
              {current && formatProgress(current)}
            </p>
          </div>
          {actions(latest)}
        </section>
      )}
      {rest.length > 0 && (
        <ul className="library-rows">
          {rest.map((m) => (
            <li key={m.id}>
              <div>
                <strong>{m.name}</strong>
                <p>{meta(m)}</p>
              </div>
              {actions(m)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
