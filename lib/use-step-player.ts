import { useEffect, useState } from "react";

export type Delay = number | ((index: number) => number); // in milliseconds

// Moves through any list of steps. It only knows how many steps there are,
// so every lesson can use it.
export function useStepPlayer(
  stepCount: number,
  delay: Delay,
  startPlaying = false,
  isWaitingAt: (index: number) => boolean = () => false, // stands still here
) {
  const [index, setIndex] = useState(0);
  const [playRequested, setPlayRequested] = useState(startPlaying);

  const lastIndex = stepCount - 1;
  const isAtEnd = index >= lastIndex;
  const isPlaying = playRequested && !isAtEnd && !isWaitingAt(index);
  const delayMs = typeof delay === "function" ? delay(index) : delay;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => setIndex(index + 1), delayMs);
    return () => clearTimeout(timer);
  }, [isPlaying, index, delayMs]);

  // Moving by hand always stops autoplay.
  function goTo(nextIndex: number) {
    setPlayRequested(false);
    setIndex(Math.min(Math.max(nextIndex, 0), lastIndex));
  }

  function togglePlay() {
    if (isPlaying) {
      setPlayRequested(false);
      return;
    }
    if (isAtEnd) setIndex(0);
    setPlayRequested(true);
  }

  function playFromStart() {
    setIndex(0);
    setPlayRequested(true);
  }

  return { index, isAtEnd, isPlaying, goTo, togglePlay, playFromStart };
}
