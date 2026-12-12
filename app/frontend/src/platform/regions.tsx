import { useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";

// One React tree, with independently updated regions. Existing controllers
// sometimes need to focus a control immediately after submitting a change.
export function createRegion() {
  let snapshot: ReactNode = null;
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const getSnapshot = () => snapshot;
  return {
    View() {
      return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    },
    show(content: ReactNode) {
      snapshot = content;
      flushSync(() => listeners.forEach((listener) => listener()));
    },
  };
}
export function createRegions<const Id extends string>(...names: Id[]) {
  const regions = new Map(names.map((name) => [name, createRegion()]));
  function Slot({ name }: { name: Id }) {
    const View = regions.get(name)!.View;
    return <View />;
  }
  function display(name: Id, content: ReactNode) {
    const region = regions.get(name);
    if (!region) throw new Error("Unknown interface region " + name);
    region.show(content);
  }
  return { Slot, display };
}
export const shell = createRegions("library", "review");
