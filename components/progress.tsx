"use client";

import Link from "next/link";
import { toggleFinished, useFinished } from "@/lib/progress";

// A tick beside the title of a finished lesson.
export function FinishedTick({ slug }: { slug: string }) {
  if (!useFinished().has(slug)) return null;
  return (
    <span className="shrink-0 font-bold text-accent">
      <span aria-hidden="true">✓</span>
      <span className="sr-only">(finished)</span>
    </span>
  );
}

export function LevelProgress({ slugs }: { slugs: string[] }) {
  const finished = useFinished();
  const count = slugs.filter((slug) => finished.has(slug)).length;
  if (count === 0) return <>{slugs.length} visual {slugs.length === 1 ? "lesson" : "lessons"}</>;
  return (
    <>
      {count} of {slugs.length} lessons finished
    </>
  );
}

export function FinishButton({ slug }: { slug: string }) {
  const isFinished = useFinished().has(slug);
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <button
        type="button"
        onClick={() => toggleFinished(slug)}
        className="button"
      >
        {isFinished ? "Mark as not finished" : "Mark as finished"}
      </button>
      <p role="status" className="font-medium sm:text-lg">
        {isFinished && (
          <>
            <span aria-hidden="true" className="font-bold text-accent">
              ✓{" "}
            </span>
            Finished. It comes back in{" "}
            <Link href="/revise" className="underline underline-offset-4">
              Revise
            </Link>
            .
          </>
        )}
      </p>
    </div>
  );
}
