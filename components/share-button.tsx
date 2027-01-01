"use client";

import { useState } from "react";

// Opens the share menu of a phone. Other browsers copy the address instead.
export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    setMessage("");
    const url = location.href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      }
    } catch (error) {
      // Closing the share menu is not a mistake.
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Could not copy. Use the address of this page.");
    }
  }

  return (
    <span className="flex items-center gap-3">
      <button type="button" onClick={share} className="py-2 underline underline-offset-4">
        Share this lesson
      </button>
      <span role="status" className="font-medium text-accent">
        {message}
      </span>
    </span>
  );
}
