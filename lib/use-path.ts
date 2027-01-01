import { createSavedChoice } from "./saved-choice";

// The path the learner follows. Its lessons then say what comes next on it.
export const { choose: choosePath, useChoice: useChosenPath } = createSavedChoice<string>("visualtech:path", (saved) => saved ?? undefined, "");
