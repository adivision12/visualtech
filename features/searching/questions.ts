import { pickQuestions } from "../../lib/questions.ts";
import type { Step } from "./step.ts";

const answers: Partial<Record<Step["kind"], string>> = {
  "go-left": "Look left",
  "go-right": "Look right",
  found: "Found it",
};

// After each look at the middle: where does the search go now?
export function askWhereNext(steps: Step[], target: number) {
  return pickQuestions(
    steps.flatMap(({ kind, low, high, value }, i) => {
      const answer = answers[kind];
      // When nothing is left on that side, no option would be right.
      return answer && low <= high
        ? [[i, { text: `The middle is ${value} and we need ${target}. What now?`, options: Object.values(answers), answer }]]
        : [];
    }),
  );
}
