// An automatic explanation: the idea, the algorithm running, then what to remember.
export type Story<Step> = {
  steps: Step[];
  chapters: { title: string; start: number }[];
};

export function createStory<Step>(
  intro: Step[],
  running: Step[],
  ending: Step[],
): Story<Step> {
  return {
    steps: [...intro, ...running, ...ending],
    chapters: [
      { title: "The idea", start: 0 },
      { title: "Watch it run", start: intro.length },
      { title: "Remember", start: intro.length + running.length },
    ],
  };
}

// How long a comment stays on screen, so longer ones get more time.
export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(2800, 1400 + words * 260);
}
