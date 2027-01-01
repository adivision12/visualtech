import type { Scene } from "../stage/scene.ts";
import type { Step } from "./step.ts";

const conclusions: Partial<Record<Step["kind"], [sign: string, result: string]>> = {
  check: ["?", ""],
  "go-right": ["<", ", discard left"],
  "go-left": [">", ", discard right"],
  found: ["=", ", found"],
};

export function describeStep({ kind, value, result }: Step, target: number) {
  const conclusion = conclusions[kind];
  if (conclusion && value !== null) return `${value} ${conclusion[0]} ${target}${conclusion[1]}`;
  return result ?? (kind === "not-found" ? "Not in the array" : `Find ${target}`);
}

export function toScenes(values: number[], target: number, steps: Step[]): Scene[] {
  return steps.map((step) => {
    const { kind, low, high, mid } = step;
    return {
      bubble: describeStep(step, target),
      rows: [
        {
          cells: values,
          range: low <= high ? [low, high] : [-1, -1],
          [kind === "found" ? "done" : "active"]: mid === null ? [] : [mid],
          pointers: {
            ...(low <= high && { low, high }),
            ...(mid !== null && { mid }),
          },
        },
      ],
    };
  });
}
