"use client";

// Shown in place of a lesson, for example when its steps could not be downloaded.
export default function LessonError() {
  return (
    <div role="alert" className="max-w-[60ch]">
      <h1 className="text-4xl font-semibold tracking-tight">This lesson could not load</h1>
      <p className="mt-3 text-lg text-muted">Check your connection, then reload.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="button button-main mt-6"
      >
        Reload the page
      </button>
    </div>
  );
}
