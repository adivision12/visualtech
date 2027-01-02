"use client";

import Link from "next/link";
import type { LessonLink, PathPart } from "@/lib/paths";
import { useFinished } from "@/lib/progress";
import { choosePath } from "@/lib/use-path";

type PathProps = { path: string; lessons: LessonLink[] };

const useNext = (lessons: LessonLink[]) => {
  const finished = useFinished();
  return { finished, count: lessons.filter(({ slug }) => finished.has(slug)).length, next: lessons.find(({ slug }) => !finished.has(slug)) };
};

export function PathBar({ lessons }: Pick<PathProps, "lessons">) {
  const { count } = useNext(lessons);
  return (
    <div>
      <p className="font-medium">{count > 0 ? `${count} of ${lessons.length} lessons finished` : `${lessons.length} lessons`}</p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-clip rounded-full bg-line">
        <div className="h-full origin-left rounded-full bg-accent motion-safe:transition-transform motion-safe:duration-500" style={{ transform: `scaleX(${count / lessons.length})` }} />
      </div>
    </div>
  );
}

export function PathStart({ path, lessons }: PathProps) {
  const { count, next } = useNext(lessons);
  const { href, title } = next ?? lessons[0];
  return (
    <Link href={href} onClick={() => choosePath(path)} className="button button-main h-auto! min-h-11 max-w-full py-2 text-center whitespace-normal!">
      {!next ? "Start again" : count > 0 ? `Continue: ${title}` : `Start with ${title}`}
    </Link>
  );
}

// The stages of the path as a list, with how far you are in each. A click goes down to its lessons.
export function PathParts({ parts }: { parts: PathPart[] }) {
  const finished = useFinished();
  return (
    <nav aria-label="Stages" className="card p-2 sm:p-3">
      <ol>
        {parts.map(({ name, lessons }, i) => {
          const done = lessons.filter((slug) => finished.has(slug)).length;
          const isDone = done === lessons.length;
          return (
            <li key={name}>
              <a href={`#part-${i + 1}`} className="group flex min-h-11 items-center gap-4 rounded-lg px-2 py-1 hover:bg-tint sm:px-3">
                <span aria-hidden="true" className={`number size-7! text-sm ${isDone ? "bg-accent! text-on-accent!" : ""}`}>
                  {isDone ? "✓" : i + 1}
                </span>
                <span className="min-w-0 flex-1 font-medium group-hover:text-accent">{name}</span>
                <span className="text-sm text-muted">{done > 0 ? `${done} of ${lessons.length}` : `${lessons.length} lessons`}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// All parts as one line, with the next lesson marked.
export function PathMap({ path, lessons, parts }: PathProps & { parts: PathPart[] }) {
  const { finished, next } = useNext(lessons);
  const links = new Map(lessons.map((lesson) => [lesson.slug, lesson]));
  return (
    <ol className="mt-16 space-y-12">
      {parts.map(({ name, about, lessons: slugs }, i) => (
        <li key={name} id={`part-${i + 1}`} className="scroll-mt-6">
          <h2 className="text-2xl font-semibold">
            {i + 1}. {name}
          </h2>
          <p className="mt-1 text-lg text-muted">{about}</p>
          <ol className="relative mt-5 space-y-2.5 before:absolute before:inset-y-6 before:left-4.25 before:w-0.5 before:bg-line">
            {slugs.map((slug) => {
              const { href, title, summary } = links.get(slug)!;
              const isDone = finished.has(slug);
              const isNext = slug === next?.slug;
              return (
                <li key={slug} className="relative flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-bold ${
                      isDone ? "border-accent bg-accent text-on-accent" : isNext ? "border-accent bg-tint text-accent" : "border-line bg-canvas text-muted"
                    }`}
                  >
                    {isDone ? "✓" : isNext ? "▶" : ""}
                  </span>
                  <Link
                    href={href}
                    onClick={() => choosePath(path)}
                    className={`min-w-0 flex-1 rounded-lg border bg-surface px-4 py-2.5 hover:border-accent md:grid md:grid-cols-[15rem_minmax(0,1fr)_auto] md:items-baseline md:gap-x-5 ${isNext ? "border-accent" : "border-line"}`}
                  >
                    <span className="font-semibold">
                      {title}
                      {isDone && <span className="sr-only"> (finished)</span>}
                    </span>
                    {isNext && <span className="text-sm font-semibold text-accent max-md:ml-2 md:order-last">Next for you</span>}
                    <span className="block text-muted">{summary}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}
