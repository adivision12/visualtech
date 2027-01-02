// app/browser-clock.tsx
"use client";

import { Suspense, use } from "react";
import { browser } from "react-dom";

function Time() {
  use(browser());
  return new Date().toLocaleTimeString("en-GB");
}

export function BrowserClock() {
  return (
    <p>
      <Suspense fallback="--:--">
        <Time />
      </Suspense>
    </p>
  );
}
