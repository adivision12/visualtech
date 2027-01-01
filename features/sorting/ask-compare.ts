import { pickQuestions, type Question, type Questions } from "../../lib/questions.ts";
import type { SortStep } from "./step.ts";

// Asks what a comparison leads to. The first one is an example. After that, the learner decides.
export function askCompare(describe: (left: number, right: number) => string, options: string[]) {
  return (steps: SortStep[]): Questions => {
    const all = steps.flatMap(({ compare, result }, i): [number, Question][] => {
      if (!compare) return [];
      const [left, right] = [compare.left.number, compare.right.number];
      return [[i, { text: `${describe(left, right)} What happens?`, options, answer: result, bubble: `${left} ? ${right}` }]];
    });
    return pickQuestions(all.slice(1));
  };
}
