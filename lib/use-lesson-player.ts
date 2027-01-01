import { useSpeed } from "./use-speed";
import { useStepPlayer, type Delay } from "./use-step-player";

// Plays the steps of a lesson at the speed the learner chose.
export function useLessonPlayer(stepCount: number, delay: Delay, startPlaying = false) {
  const speed = useSpeed();
  return useStepPlayer(
    stepCount,
    (index) => (typeof delay === "function" ? delay(index) : delay) / speed,
    startPlaying,
  );
}
