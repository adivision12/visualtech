// app/clock.tsx
"use client";

export function Clock() {
  const now = new Date();
  return <p>{now.toLocaleTimeString("en-GB")}</p>;
}
