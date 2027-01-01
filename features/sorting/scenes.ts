import { answerLines, type Output } from "../../lib/output.ts";
import type { Row, Scene } from "../stage/scene.ts";
import type { SortStep } from "./step.ts";

export function describeStep({ compare, result }: SortStep) {
  if (!compare) return result;
  const [left, right] = [compare.left.number, compare.right.number];
  const sign = left === right ? "=" : left < right ? "<" : ">";
  return `${left} ${sign} ${right}, ${result.charAt(0).toLowerCase()}${result.slice(1)}`;
}

// The numbers before the first step and after the last one.
export function outputOf(steps: SortStep[]): Output {
  const valuesOf = ({ items }: SortStep) => items.map(({ value }) => value);
  return {
    input: [["Array", valuesOf(steps[0]).join(", ")]],
    lines: answerLines(valuesOf(steps.at(-1)!), "The same numbers, smallest first."),
  };
}

export function toScenes(steps: SortStep[]): Scene[] {
  const extra = steps.find(({ output }) => output)?.output?.title;
  return steps.map((step) => {
    const { items, active, sorted, range, raised, pointers, output } = step;
    const rows: Row[] = [
      {
        look: "bars",
        cells: items.map(({ value }) => value),
        ids: items.map(({ id }) => id),
        active,
        done: sorted,
        range: range ?? undefined,
        raised,
        pointers,
      },
    ];
    if (extra) rows.push({ title: extra, cells: output?.values ?? [], hideIndexes: true });
    return { rows, bubble: describeStep(step) };
  });
}
