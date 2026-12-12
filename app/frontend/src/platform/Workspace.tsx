import { useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Navigation, type View } from "./Navigation";
import type { Translate } from "./Library";

interface WorkspaceState {
  view: string;
  count: number;
  t: Translate;
  go: (view: View) => void;
}
const listeners = new Set<() => void>();
let state: WorkspaceState = {
  view: "table",
  count: 0,
  t: (text) => text,
  go: (view) => updateWorkspace({ view }),
};
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
// A game with unsaved drafts can supply its own go handler. It commits
// the view change here only after its guard has accepted the navigation.
export function updateWorkspace(changes: Partial<WorkspaceState>) {
  state = { ...state, ...changes };
  flushSync(() => listeners.forEach((listener) => listener()));
}
export function WorkspaceNavigation() {
  const props = useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
  return <Navigation {...props} />;
}
export function Screen({
  name,
  label,
  children,
}: {
  name: string;
  label?: string;
  children: ReactNode;
}) {
  const active = () => state.view === name;
  const visible = useSyncExternalStore(subscribe, active, active);
  // Keep forms and pending analysis mounted across tab changes.
  return (
    <section
      id={"view-" + name}
      className="view"
      aria-label={label}
      hidden={!visible}
    >
      {children}
    </section>
  );
}
