// A step changes the picture, so it has to be seen. When a button is pressed while a good part of the picture
// is still below the screen or behind the buttons, this scrolls just far enough.
export function showPicture(player: HTMLElement) {
  const [picture, controls] = ["[data-picture]", "[data-controls]"].map((part) => player.querySelector(part)?.getBoundingClientRect());
  if (!picture || !controls) return;
  const distance = distanceTo(picture, window.innerHeight - controls.height);
  if (distance <= 24) return;
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: distance, behavior: isCalm ? "instant" : "smooth" });
}

// How far to scroll until the picture ends above the buttons. Its top never leaves the screen.
export const distanceTo = ({ top, bottom }: { top: number; bottom: number }, end: number) => Math.min(bottom - end, top);
