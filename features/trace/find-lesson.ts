import { list, number, object, oneOf, text, type Check } from "../../lib/check.ts";
import { loadDsaContent } from "../../lib/dsa-content.ts";
import { createLesson, type Input, type Kind, type TraceLesson } from "./lesson.ts";
import { traceDefinitions } from "./lessons/index.ts";

const numbers = list(number, 1);
const checks: Record<Kind, Check> = {
  numbers,
  number,
  text,
  words: list(text, 1),
  pairs: list(numbers, 1),
  tree: list((value, place) => (typeof value === "number" ? undefined : oneOf(null)(value, place)), 1),
  edges: list(numbers, 1),
};

// Server only, like everything that reads files.
export function loadTraceContent(slug: string) {
  const fields = Object.entries(traceDefinitions[slug].input).map(([name, { kind }]) => [name, checks[kind]]);
  return loadDsaContent<Input>(slug, { example: object(Object.fromEntries(fields)) });
}

export const isTraceLesson = (slug: string) => slug in traceDefinitions;

export const findTraceLesson = (slug: string): TraceLesson =>
  createLesson(traceDefinitions[slug], loadTraceContent(slug));

export const allTraceLessons = (): Record<string, TraceLesson> =>
  Object.fromEntries(Object.keys(traceDefinitions).map((slug) => [slug, findTraceLesson(slug)]));
