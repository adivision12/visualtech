import { readingTime, type Story } from "./story";
import { useStepPlayer } from "./use-step-player";

// Starts by itself and waits long enough at each step to read its comment.
export function useStoryPlayer(story: Story<{ reason: string }>) {
  return useStepPlayer(
    story.steps.length,
    (index) => readingTime(story.steps[index].reason),
    true,
  );
}
