const drawings: Record<string, string> = {
  dsa: "M12 6.5 6.5 14M12 6.5 17.5 14M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM18 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  javascript: "M9 4H8a2 2 0 0 0-2 2v3.5L4 12l2 2.5V18a2 2 0 0 0 2 2h1M15 4h1a2 2 0 0 1 2 2v3.5l2 2.5-2 2.5V18a2 2 0 0 1-2 2h-1M12 9v6",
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
