"use client";

import Link from "next/link";
import type { PathPart } from "@/lib/paths";
import { useFinished } from "@/lib/progress";

// The stages of a path as one line from the first to the last, with how far you are in each.
export function RoadMap({ href, parts }: { href: string; parts: PathPart[] }) {
  const finished = useFinished();
  return (
    <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
      {parts.map(({ name, about, lessons }, i) => {
        const done = lessons.filter((slug) => finished.has(slug)).length;
        const isDone = done === lessons.length;
        const isLast = i === parts.length - 1;
        return (
          <li key={name} className="group relative flex gap-x-5 sm:flex-col">
            {/* The line: down on a phone, and to the right when stages stand beside each other. */}
            <div aria-hidden="true" className="flex shrink-0 flex-col items-center sm:w-full sm:flex-row">
              <span className={`number ${isDone ? "bg-accent! text-on-accent!" : ""}`}>{isDone ? "✓" : i + 1}</span>
              {!isLast && (
                <>
                  <span className={`w-0.5 flex-1 sm:h-0.5 sm:w-auto ${isDone ? "bg-accent" : "bg-line"}`} />
                  <svg viewBox="0 0 10 10" className={`size-2.5 rotate-90 sm:rotate-0 ${isDone ? "fill-accent" : "fill-line"}`}>
                    <path d="M0 0 10 5 0 10z" />
                  </svg>
                </>
              )}
            </div>
            <div className="min-w-0 flex-1 max-sm:pb-7 sm:mt-4">
              <h3 className="text-lg leading-snug font-semibold">
                <Link href={`${href}#part-${i + 1}`} className="cover group-hover:text-accent">
                  {name}
                </Link>
              </h3>
              <p className="mt-1 text-muted">{about}</p>
              <p className="mt-2 text-sm font-medium">{done > 0 ? `${done} of ${lessons.length} lessons finished` : `${lessons.length} lessons`}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
