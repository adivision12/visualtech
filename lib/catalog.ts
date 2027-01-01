import { dsa } from "./catalog/dsa.ts";
import { javascript } from "./catalog/javascript.ts";
import { systemDesign } from "./catalog/system-design.ts";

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
export const subjects: Subject[] = [dsa, javascript, systemDesign];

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
