"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { subjects } from "@/lib/catalog";
import { createSearchIndex, searchLessons } from "@/lib/search";
import { FinishedTick } from "./progress";

const index = createSearchIndex(subjects);

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const results = searchLessons(index, useDeferredValue(query));
  const hasQuery = query.trim() !== "";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = () => dialogRef.current?.close();

  // Safari does not know `closedby` yet, so close on clicks outside by hand there.
  function handleClick(event: React.MouseEvent<HTMLDialogElement>) {
    if ("closedBy" in HTMLDialogElement.prototype || event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const isInside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!isInside) close();
  }

  // Enter opens the best match, using what is typed right now.
  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const [best] = searchLessons(index, query);
    if (!best) return;
    close();
    router.push(best.href);
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="search-title"
      onClose={onClose}
      onClick={handleClick}
      className="mx-auto mt-4 mb-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-xl bg-surface text-ink open:flex sm:mt-20 sm:max-h-[calc(100dvh-10rem)]"
    >
      <div className="px-5 pt-5 sm:px-7">
        <h1 id="search-title" className="text-2xl font-semibold">
          Search lessons
        </h1>
        <form onSubmit={handleSubmit} role="search" className="mt-3 flex gap-3">
          <input
            type="search"
            aria-label="Topic or algorithm"
            aria-describedby="search-help"
            autoComplete="off"
            enterKeyHint="go"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-lg"
          />
          <button
            type="button"
            onClick={close}
            className="h-12 rounded-md px-3 font-medium hover:bg-soft"
          >
            Close
          </button>
        </form>
        <p id="search-help" role="status" className="py-3 text-muted">
          {!hasQuery && "Try “window”, “kadane” or “cache”."}
          {hasQuery && results.length === 0 && "No lesson matches. Try a shorter or different word."}
          {hasQuery && results.length > 0 && `${results.length} found. Enter opens the first one.`}
        </p>
      </div>
      {results.length > 0 && (
        <ul className="min-h-0 overflow-y-auto overscroll-contain border-t border-line px-2 py-2 sm:px-4">
          {results.map(({ title, slug, summary, href, place }) => (
            <li key={`${href} ${title}`}>
              <Link
                href={href}
                prefetch={false}
                onClick={close}
                className="block rounded-md px-3 py-3 -outline-offset-3 hover:bg-soft"
              >
                <span className="flex justify-between gap-3 text-lg font-semibold">
                  {title}
                  {slug && <FinishedTick slug={slug} />}
                </span>
                <span className="block text-muted">
                  {summary && `${summary} `}
                  {place}
                  {!slug && ", coming soon"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
