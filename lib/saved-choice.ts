import { useSyncExternalStore } from "react";

// A choice that is kept in this browser and used by every lesson. Anything can end up in
// storage, so `parse` returns nothing for a value we do not know.
export function createSavedChoice<Value>(key: string, parse: (saved: string | null) => Value | undefined, start: Value) {
  const listeners = new Set<() => void>();
  let chosen = start;

  function get() {
    try {
      chosen = parse(localStorage.getItem(key)) ?? start;
    } catch {
      // Storage is blocked. The choice then lasts until the page is closed.
    }
    return chosen;
  }

  function choose(value: Value) {
    chosen = value;
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // See above.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    // Fires when another tab changes the choice.
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  // The server cannot see the browser's storage, so pages begin with the start value.
  const useChoice = () => useSyncExternalStore(subscribe, get, () => start);
  return { choose, useChoice };
}
