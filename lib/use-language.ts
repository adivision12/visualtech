import { useSyncExternalStore } from "react";
import { languages, type Language } from "./program";

// The chosen language is kept in this browser and used by every lesson.
const KEY = "visualtech:language";
const listeners = new Set<() => void>();
let chosen: Language = "javascript";

function getLanguage(): Language {
  try {
    const saved = localStorage.getItem(KEY);
    // Anything can end up in storage, so only accept a language we have.
    chosen = languages.find(({ id }) => id === saved)?.id ?? "javascript";
  } catch {
    // Storage is blocked. The choice then lasts until the page is closed.
  }
  return chosen;
}

export function chooseLanguage(language: Language) {
  chosen = language;
  try {
    localStorage.setItem(KEY, language);
  } catch {
    // See above.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Fires when another tab changes the language.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// The server cannot see the browser's storage, so pages start in JavaScript.
export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage, () => "javascript" as const);
