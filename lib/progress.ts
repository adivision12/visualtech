import { useSyncExternalStore } from "react";

// A finished lesson comes back after some days, each time later than before.
export const GAPS = [1, 3, 7, 21];

// How often it was revised, and on which day it was seen last. Days are counted from 1970.
export type Review = { times: number; last: number };
export type Finished = ReadonlyMap<string, Review>;

const KEY = "visualtech:finished";
const nothing: Finished = new Map();
const listeners = new Set<() => void>();

let shownText: string | null = null;
let finished = nothing;

const isDay = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

// Anything can end up in storage, so never trust its shape. The first version saved a list
// of slugs without days, so those lessons count as seen long ago.
export function parseFinished(text: string | null): Finished {
  try {
    const value: unknown = JSON.parse(text ?? "[]");
    if (typeof value !== "object" || value === null) return nothing;
    if (Array.isArray(value)) return new Map(value.filter((slug) => typeof slug === "string").map((slug) => [slug, { times: 0, last: 0 }]));
    return new Map(
      Object.entries(value).flatMap(([slug, review]) =>
        Array.isArray(review) && isDay(review[0]) && isDay(review[1]) ? [[slug, { times: review[0], last: review[1] }]] : [],
      ),
    );
  } catch {
    return nothing;
  }
}

export const writeFinished = (all: Finished) =>
  JSON.stringify(Object.fromEntries([...all].map(([slug, { times, last }]) => [slug, [times, last]])));

// The day a lesson should be seen again, or nothing when it has come back often enough.
export const dueOn = ({ times, last }: Review) => (times < GAPS.length ? last + GAPS[times] : undefined);

// Lessons to revise today, those that wait longest first, and the ones after that.
export function planRevision(all: Finished, day: number) {
  const planned = [...all]
    .flatMap(([slug, review]) => {
      const due = dueOn(review);
      return due === undefined ? [] : [{ slug, ...review, due }];
    })
    .toSorted((a, b) => a.due - b.due);
  return { today: planned.filter(({ due }) => due <= day), later: planned.filter(({ due }) => due > day) };
}

// The day where the learner is, which changes at their own midnight.
export function dayNumber(now = new Date()) {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
}

function getFinished() {
  let text = shownText;
  try {
    text = localStorage.getItem(KEY);
  } catch {
    // Storage is blocked. Progress then lasts until the page is closed.
  }
  // React needs the same Map back while nothing has changed.
  if (text !== shownText) {
    shownText = text;
    finished = parseFinished(text);
  }
  return finished;
}

function change(edit: (next: Map<string, Review>) => void) {
  const next = new Map(getFinished());
  edit(next);
  const text = writeFinished(next);
  try {
    localStorage.setItem(KEY, text);
  } catch {
    shownText = text;
    finished = next;
  }
  listeners.forEach((listener) => listener());
}

export const toggleFinished = (slug: string) =>
  change((next) => {
    if (!next.delete(slug)) next.set(slug, { times: 0, last: dayNumber() });
  });

// After a revision: known lessons wait longer, the others start again.
export const revise = (slug: string, isKnown: boolean) =>
  change((next) => next.set(slug, { times: isKnown ? (next.get(slug)?.times ?? 0) + 1 : 0, last: dayNumber() }));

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

// Nothing on the server, where the learner's day is not known.
export function useToday(): number | undefined {
  return useSyncExternalStore(subscribe, () => dayNumber(), () => undefined);
}
