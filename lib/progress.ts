import { useSyncExternalStore } from "react";

// Finished lessons are kept in this browser, as a list of slugs.
const KEY = "visualtech:finished";
const nothing: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

let shownText: string | null = null;
let finished = nothing;

// Anything can end up in storage, so never trust its shape.
export function parseFinished(text: string | null): ReadonlySet<string> {
  try {
    const value: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(value)
      ? new Set(value.filter((slug): slug is string => typeof slug === "string"))
      : nothing;
  } catch {
    return nothing;
  }
}

function getFinished() {
  let text = shownText;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    // Storage is blocked. Progress then lasts until the page is closed.
  }
  // React needs the same Set back while nothing has changed.
  if (text !== shownText) {
    shownText = text;
    finished = parseFinished(text);
  }
  return finished;
}

export function toggleFinished(slug: string) {
  const next = new Set(getFinished());
  if (!next.delete(slug)) next.add(slug);
  const text = JSON.stringify([...next]);
  try {
    localStorage.setItem(KEY, text);
  } catch {
    shownText = text;
    finished = next;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Fires when another tab changes the list.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// The server cannot see the browser's storage, so pages start with nothing finished.
export function useFinished() {
  return useSyncExternalStore(subscribe, getFinished, () => nothing);
}
