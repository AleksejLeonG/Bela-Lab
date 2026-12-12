import type { Translate } from "./Library";
const links = [
  [
    "table",
    "Play",
    <>
      <rect
        x="8"
        y="4"
        width="12"
        height="17"
        rx="2.4"
        transform="rotate(10 14 12)"
      />
      <path d="M5 18 2.8 6.3a2 2 0 0 1 1.6-2.4L11 2.4" />
      <path d="m14 9 2 3-3 2-1.6-3Z" fill="currentColor" stroke="none" />
    </>,
  ],
  [
    "review",
    "Review",
    <>
      <path d="M3 11a9 9 0 1 1 1.7 6.3M3 5.5V11h5.5" />
      <path d="m11 8 6 4-6 4Z" fill="currentColor" stroke="none" />
    </>,
  ],
  [
    "saved",
    "Library",
    <>
      <rect x="3" y="4" width="4.3" height="16" rx="1" />
      <path d="M11 4v16m3.3-15 3.8-1 3.5 15-3.8 1z" />
    </>,
  ],
] as const;
export type View = (typeof links)[number][0];
export function Navigation({
  view,
  count,
  t,
  go,
}: {
  view: string;
  count: number;
  t: Translate;
  go: (view: View) => void;
}) {
  return (
    <>
      {links.map(([id, label, icon]) => (
        <button
          type="button"
          key={id}
          className={"nav-item" + (view === id ? " active" : "")}
          data-view={id}
          aria-current={view === id ? "page" : undefined}
          onClick={() => go(id)}
        >
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {icon}
            </svg>
          </span>
          <span>{t(label)}</span>
          {id === "saved" && (
            <span
              id="saved-count"
              className="nav-count"
              aria-label={t("Saved matches")}
            >
              {count}
            </span>
          )}
        </button>
      ))}
    </>
  );
}
