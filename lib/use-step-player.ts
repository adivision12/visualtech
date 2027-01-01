import { useEffect, useState } from "react";

// Moves through any list of steps. It only knows how many steps there are,
// so every lesson can use it.
export function useStepPlayer(
  stepCount: number,
  delay: number | ((index: number) => number) = 1800,
  startPlaying = false,
) {
  const [index, setIndex] = useState(0);
  const [playRequested, setPlayRequested] = useState(startPlaying);
  const [speed, setSpeed] = useState(1);

  const lastIndex = stepCount - 1;
  const isAtEnd = index >= lastIndex;
  const isPlaying = playRequested && !isAtEnd;
  const delayMs = (typeof delay === "function" ? delay(index) : delay) / speed;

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

  return { index, isAtEnd, isPlaying, speed, setSpeed, goTo, togglePlay, playFromStart };
}
