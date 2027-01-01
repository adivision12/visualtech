import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseJson } from "../../lib/check.ts";
import { checkLesson } from "./check-lesson.ts";
import type { SystemLesson } from "./system.ts";

// Every system design lesson is a file here, named after the last part of its URL.
const folder = join(process.cwd(), "content/system-design");

export const systemSlugs = () =>
  readdirSync(folder).filter((file) => file.endsWith(".json")).map((file) => file.slice(0, -".json".length));

// Server only. Read each time, so that while developing a saved file shows after a refresh.
export function findSystemLesson(slug: string): SystemLesson | undefined {
  const path = join(folder, `${slug}.json`);
  if (!existsSync(path)) return undefined;
  return parseLesson(readFileSync(path, "utf8"), `${slug}.json`);
}

export function parseLesson(json: string, file: string): SystemLesson {
  const lesson = parseJson(json, file, writeOutQueue);
  checkLesson(lesson, file);
  return lesson as SystemLesson;
}

// A long queue is written as { "from": 2, "to": 51 } instead of fifty texts.
function writeOutQueue(key: string, value: { from?: unknown; to?: unknown }) {
  if (key !== "queue" || typeof value?.from !== "number" || typeof value.to !== "number") return value;
  const first = value.from;
  return Array.from({ length: value.to - first + 1 }, (_, i) => String(first + i));
}
