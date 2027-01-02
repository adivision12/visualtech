import { browser } from "./catalog/browser.ts";
import { dsa } from "./catalog/dsa.ts";
import { javascript } from "./catalog/javascript.ts";
import { nextjs } from "./catalog/nextjs.ts";
import { nodejs } from "./catalog/nodejs.ts";
import { react } from "./catalog/react.ts";
import { sql } from "./catalog/sql.ts";
import { systemDesign } from "./catalog/system-design.ts";
import { typescript } from "./catalog/typescript.ts";

export type ListedLesson = {
  title: string;
  summary?: string; // topics that are only planned may leave this out
  keywords?: string; // other names people search for
  slug?: string; // the last part of the URL, missing while there is no page
};

export type Topic = { name: string; about: string; lessons: ListedLesson[] };
export type Level = { slug: string; name: string; about: string; topics: Topic[] };
export type Subject = {
  slug: string;
  name: string;
  shortName: string;
  about: string;
  levels: Level[];
};

// The one list of everything on the site. Routes, menus and pages all read it.
export const subjects: Subject[] = [dsa, javascript, typescript, browser, react, nextjs, nodejs, sql, systemDesign];

// How the menus and the home page sort them.
const groups = [
  { name: "Frontend", about: "Everything between an idea and the screen.", slugs: ["javascript", "typescript", "browser", "react", "nextjs"] },
  { name: "Backend", about: "Servers, data, and many people at once.", slugs: ["nodejs", "sql"] },
  { name: "Foundations", about: "Useful in every job, with every language.", slugs: ["dsa", "system-design", "git"] },
];
export const subjectGroups = groups.map(({ slugs, ...group }) => ({ ...group, subjects: slugs.flatMap((slug) => subjects.find((subject) => subject.slug === slug) ?? []) }));

export const findSubject = (slug: string) => subjects.find((subject) => subject.slug === slug);

export function findLevel(subjectSlug: string, levelSlug: string) {
  const subject = findSubject(subjectSlug);
  const level = subject?.levels.find(({ slug }) => slug === levelSlug);
  return subject && level && { subject, level };
}

export const readyLessons = ({ topics }: Level) =>
  topics.flatMap(({ lessons }) => lessons.filter(({ slug }) => slug));

// A ready lesson with the one after it in the same level.
export function findLesson(subjectSlug: string, levelSlug: string, slug: string) {
  const lessons = readyLessons(findLevel(subjectSlug, levelSlug)!.level);
  const position = lessons.findIndex((lesson) => lesson.slug === slug);
  const { title, summary = "" } = lessons[position];
  const next = lessons[position + 1];
  return {
    slug,
    title,
    summary,
    path: `/${subjectSlug}/${levelSlug}/${slug}`,
    next: next && { title: next.title, href: `/${subjectSlug}/${levelSlug}/${next.slug}` },
  };
}

// Every address of a level and of a lesson, so pages and their pictures are built in advance.
export const levelParams = () =>
  subjects.flatMap((subject) => subject.levels.map((level) => ({ subject: subject.slug, level: level.slug })));

export const lessonParams = () =>
  subjects.flatMap((subject) =>
    subject.levels.flatMap((level) =>
      readyLessons(level).map(({ slug }) => ({ subject: subject.slug, level: level.slug, lesson: slug! })),
    ),
  );
