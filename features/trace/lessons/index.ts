import type { TraceDefinition } from "../lesson.ts";
import { arrays } from "./arrays.ts";
import { backtracking } from "./backtracking.ts";
import { binarySearchPatterns } from "./binary-search-patterns.ts";
import { dynamicProgramming } from "./dynamic-programming.ts";
import { graphs } from "./graphs.ts";
import { greedy } from "./greedy.ts";
import { hashing, onePass } from "./hashing.ts";
import { heapsAndDeques } from "./heaps-and-deques.ts";
import { linkedLists } from "./linked-lists.ts";
import { math } from "./math.ts";
import { recursion } from "./recursion.ts";
import { searching } from "./searching.ts";
import { stacks } from "./stacks.ts";
import { strings } from "./strings.ts";
import { textSearch } from "./text-search.ts";
import { trees } from "./trees.ts";
import { slidingWindow, twoPointers } from "./two-pointers.ts";

// The key is the file name, so the browser can load one group at a time.
const groups = {
  arrays,
  backtracking,
  "binary-search-patterns": binarySearchPatterns,
  "dynamic-programming": dynamicProgramming,
  graphs,
  greedy,
  hashing: { ...hashing, ...onePass },
  "heaps-and-deques": heapsAndDeques,
  "linked-lists": linkedLists,
  math,
  recursion,
  searching,
  stacks,
  strings,
  "text-search": textSearch,
  trees,
  "two-pointers": { ...twoPointers, ...slidingWindow },
};

export type TraceGroup = keyof typeof groups;

// The programs of every lesson, by the last part of its URL. Import this on the server
// only: it would send all of them to the browser.
export const traceDefinitions: Record<string, TraceDefinition> = Object.assign(
  {},
  ...Object.values(groups),
);

export const groupOf = (slug: string) =>
  (Object.keys(groups) as TraceGroup[]).find((name) => slug in groups[name])!;
