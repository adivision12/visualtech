import type { TraceDefinition } from "../lesson";
import type { TraceGroup } from "./index";

type LessonFile = Record<string, Record<string, TraceDefinition>>;

const files: Record<TraceGroup, () => Promise<LessonFile>> = {
  arrays: () => import("./arrays"),
  backtracking: () => import("./backtracking"),
  "binary-search-patterns": () => import("./binary-search-patterns"),
  "dynamic-programming": () => import("./dynamic-programming"),
  graphs: () => import("./graphs"),
  greedy: () => import("./greedy"),
  hashing: () => import("./hashing"),
  "heaps-and-deques": () => import("./heaps-and-deques"),
  "linked-lists": () => import("./linked-lists"),
  math: () => import("./math"),
  recursion: () => import("./recursion"),
  searching: () => import("./searching"),
  stacks: () => import("./stacks"),
  strings: () => import("./strings"),
  "text-search": () => import("./text-search"),
  trees: () => import("./trees"),
  "two-pointers": () => import("./two-pointers"),
};

const loaded = new Map<string, Promise<TraceDefinition>>();

// Gives back the same promise every time, which React's `use` needs. That includes
// a failed one: a new promise on each render would download again without end.
export function loadDefinition(group: TraceGroup, slug: string) {
  let definition = loaded.get(slug);
  if (!definition) {
    definition = files[group]().then((file) => Object.assign({}, ...Object.values(file))[slug]);
    loaded.set(slug, definition);
  }
  return definition;
}
