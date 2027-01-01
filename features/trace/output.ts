import { answerLines, type Output } from "../../lib/output.ts";
import { exampleOf, trace, type Input, type TraceLesson } from "./lesson.ts";
import { formatField } from "./parse-field.ts";

// What the learner's input is, and what the code gives back for it.
export function outputFor({ input: fields, outputNote }: TraceLesson, input: Input, { steps, answer }: ReturnType<typeof trace>): Output {
  const { result, reason } = steps.at(-1)!;
  return {
    input: Object.entries(fields).map(([name, { label, kind }]) => [label, formatField({ kind, value: input[name] })]),
    lines: answerLines(answer, outputNote ?? `${result}. ${reason}`),
  };
}

export function exampleOutput(lesson: TraceLesson): Output {
  const input = exampleOf(lesson);
  return outputFor(lesson, input, trace(lesson, input));
}
