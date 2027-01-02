// app/shoes/fold.tsx
"use client";

import { useState, type ReactNode } from "react";

type Props = { children: ReactNode };

export function Fold({ children }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section>
      <button onClick={() => setIsOpen(!isOpen)}>
        Reviews
      </button>
      {isOpen && children}
    </section>
  );
}
