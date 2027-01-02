import type { ReactNode } from "react";

// The first section of a page: words on the left, and something to use on the right.
// It ends where the window ends, so nothing of the next section is visible.
export function FirstWindow({ children }: { children: ReactNode }) {
  return (
    <section className="border-b border-line">
      <div className="first-window mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:gap-16">
        {children}
      </div>
    </section>
  );
}
