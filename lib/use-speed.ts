import type { CSSProperties } from "react";
import { createSavedChoice } from "./saved-choice";

// How fast lessons play. 1 gives enough time to read each step.
export const speeds = [0.5, 0.75, 1, 1.5, 2, 3] as const;
export type Speed = (typeof speeds)[number];

export const { choose: chooseSpeed, useChoice: useSpeed } = createSavedChoice<Speed>(
  "visualtech:speed",
  (saved) => speeds.find((speed) => String(speed) === saved),
  1,
);

// Movements inside take this many times as long, so they still end before the next step.
export const paceOf = (speed: Speed) => ({ "--pace": 1 / speed }) as CSSProperties;
