"use client";

import { useState, type ComponentType } from "react";

type SearchDialog = ComponentType<{ onClose: () => void }>;

export function SearchButton() {
  const [Dialog, setDialog] = useState<SearchDialog | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  // The dialog brings the whole catalog with it, so it loads on the first search.
  async function open() {
    setHasFailed(false);
    try {
      const { default: SearchDialog } = await import("./search-dialog");
      setDialog(() => SearchDialog);
    } catch {
      setHasFailed(true);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl font-medium hover:bg-stage sm:px-3"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-5 fill-none stroke-current stroke-2"
        >
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="m13 13 4.5 4.5" strokeLinecap="round" />
        </svg>
        <span className="sr-only sm:not-sr-only">Search</span>
      </button>
      {hasFailed && (
        <p
          role="alert"
          className="absolute inset-x-0 top-16 z-10 bg-ink px-5 py-3 text-center font-medium text-canvas"
        >
          Search could not load. Check your connection and try again.
        </p>
      )}
      {Dialog && <Dialog onClose={() => setDialog(null)} />}
    </>
  );
}
