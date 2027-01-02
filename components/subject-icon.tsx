const drawings: Record<string, string> = {
  dsa: "M12 6.5 6.5 14M12 6.5 17.5 14M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM18 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  javascript: "M9 4H8a2 2 0 0 0-2 2v3.5L4 12l2 2.5V18a2 2 0 0 0 2 2h1M15 4h1a2 2 0 0 1 2 2v3.5l2 2.5-2 2.5V18a2 2 0 0 1-2 2h-1M12 9v6",
  react: "M12 12h.01M2.5 12a9.5 3.8 0 1 0 19 0a9.5 3.8 0 1 0-19 0M7.25 3.773a9.5 3.8 60 1 0 9.5 16.454a9.5 3.8 60 1 0-9.5-16.454M16.75 3.773a9.5 3.8 120 1 0-9.5 16.454a9.5 3.8 120 1 0 9.5-16.454",
  nextjs: "M4 4.5h16v15H4zM4 8.5h16M9 16.5v-5l6 5v-5",
  nodejs: "M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4zM9 15V9.5l6 5.5V9.5",
  browser: "M3 4.5h18v15H3zM3 8.5h18M6 6.5h.01M8.5 6.5h.01M8 12.5h8M8 15.5h5",
  typescript: "M4 4h16v16H4zM7.5 11h5M10 11v5.5M17 11.8c-.5-.6-1.2-.8-1.8-.8-2 0-2.2 2.3-.2 2.7 2.2.4 2.2 2.8 0 2.8-.8 0-1.5-.3-2-.9",
  sql: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  git: "M7 4.5v15M7 9c0 3 10 1.5 10 5.5M7 3a1.8 1.8 0 1 0 0 3.6A1.8 1.8 0 0 0 7 3ZM7 17.4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM17 14.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z",
  "system-design": "M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01M12 7h5M12 17h5",
};

export function SubjectIcon({ slug }: { slug: string }) {
  return (
    <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-tint text-accent">
      <svg viewBox="0 0 24 24" className="size-5.5 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d={drawings[slug]} />
      </svg>
    </span>
  );
}
