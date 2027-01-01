import type { Questions } from "./questions";
import { readingTime, type Story } from "./story";
import { useLessonPlayer } from "./use-lesson-player";

// Starts by itself and waits long enough at each step to read its comment.
export function useStoryPlayer(story: Story<{ reason: string }>, questions?: Questions) {
  return useLessonPlayer(
    story.steps.length,
    (index) => readingTime(story.steps[index].reason),
    true,
    questions,
  );
}
