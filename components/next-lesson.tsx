"use client";

import Link from "next/link";
import type { pathsWith } from "@/lib/paths";
import { useChosenPath } from "@/lib/use-path";

type NextLessonProps = {
  next?: { title: string; href: string }; // in the same level
  paths: ReturnType<typeof pathsWith>;
};

// The next lesson of the path the learner follows, or else of the level.
export function NextLesson({ next, paths }: NextLessonProps) {
  const chosen = useChosenPath();
  const path = paths.find(({ slug }) => slug === chosen);
  const shown = path ? path.next : next;
  if (!path && !shown) return null;
  return (
    <p className="sm:text-lg">
      {path && (
        <span className="block text-base text-muted">
          <Link href={`/paths/${path.slug}`} className="inline-block py-1 underline underline-offset-4">
            {path.name}
          </Link>
          , lesson {path.position} of {path.length}
        </span>
      )}
      {shown ? (
        <>
          Next:{" "}
          <Link href={shown.href} className="inline-block py-2 font-medium underline underline-offset-4">
            {shown.title}
          </Link>
        </>
      ) : (
        "This was the last lesson of the path."
      )}
    </p>
  );
}
