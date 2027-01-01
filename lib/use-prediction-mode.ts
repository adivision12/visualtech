import { createSavedChoice } from "./saved-choice";

// Whether lessons pause and let the learner guess the next step.
export const { choose: setPredictionMode, useChoice: usePredictionMode } = createSavedChoice<boolean>(
  "visualtech:prediction",
  (saved) => (saved === null ? undefined : saved !== "false"),
  true,
);
