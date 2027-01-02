import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseJson } from "../../lib/check.ts";
import type { Output } from "../../lib/output.ts";
import type { Story } from "../../lib/story.ts";
import { checkTour } from "./check-lesson.ts";
import { createTourStory, type TourLesson, type TourStep } from "./tour.ts";

// The subjects that are made of code tours. Every lesson is a folder in `content/<subject>`, named after
// the last part of its URL, with the program and its `lesson.json`.
export const tourSubjects = ["react", "nodejs", "nextjs", "typescript", "browser", "sql"] as const;
const content = join(process.cwd(), "content");

export const tourSlugs = (subject: string) => {
  const folder = join(content, subject);
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).filter((entry) => existsSync(join(folder, entry.name, "lesson.json"))).map(({ name }) => name);
};

export const findTourFolder = (slug: string) => {
  const subject = tourSubjects.find((subject) => existsSync(join(content, subject, slug, "lesson.json")));
  return subject && { subject, folder: join(content, subject, slug) };
};
export const isTour = (slug: string) => findTourFolder(slug) !== undefined;

export type Program = { name: string; lines: string[] };
export type Tour = Pick<TourLesson, "panels" | "ideas" | "uses" | "interview" | "run" | "args"> & {
  subject: string;
  programs: Program[];
  output?: Output;
  story: Story<TourStep>;
  lesson: TourLesson;
};

// Server only. Read each time, so that while developing a saved file shows after a refresh.
export function loadTour(slug: string): Tour {
  const { subject, folder } = findTourFolder(slug)!;
  const file = `${subject}/${slug}/lesson.json`;
  const lesson = parseJson(readFileSync(join(folder, "lesson.json"), "utf8"), file);
  checkTour(lesson, file);
  const { files, panels, ideas, uses, interview, run, args } = lesson;
  const programs = files.map((name) => ({ name, lines: readFileSync(join(folder, name), "utf8").trimEnd().split("\n") }));
  const story = createTourStory(lesson);
  return { subject, programs, panels, ideas, uses, interview, run, args, output: outputOf(story.steps), story, lesson };
}

// Every printed line, with the reason of the step that printed it.
function outputOf(steps: TourStep[]): Output | undefined {
  const lines: Output["lines"] = [];
  const seen = new Set<string>();
  for (const { prints, reason } of steps) {
    const fresh = prints.filter(({ id }) => !seen.has(id));
    fresh.forEach(({ id, text, isError }, i) => {
      seen.add(id);
      lines.push({ text, isError, note: i === 0 ? reason : "" }); // two lines of one step have one reason
    });
  }
  return lines.length ? { lines } : undefined;
}
