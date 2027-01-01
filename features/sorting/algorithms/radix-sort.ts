import { ask, collectQuestions } from "../../../lib/questions.ts";
import { findLine } from "../../../lib/find-line.ts";
import { createRecorder } from "../recorder.ts";
import type { Item, SortAlgorithm } from "../step";

const placeNames: Record<number, string> = { 1: "ones", 10: "tens", 100: "hundreds" };

function createSteps(values: number[], code: string[]) {
  const { items, record, finish } = createRecorder(values);
  const max = Math.max(...values);

  for (let place = 1; place <= max; place *= 10) {
    const name = placeNames[place];
    const contents: Item[][] = Array.from({ length: 10 }, () => []);
    const buckets = (activeDigit: number | null) => ({
      title: `Buckets for the ${name} digit`,
      columns: contents.map((bucket, digit) => ({
        label: String(digit),
        values: bucket.map((item) => item.value),
        active: digit === activeDigit,
      })),
    });

    record({
      line: findLine(code, "const buckets"),
      variables: { max, place, digit: null },
      buckets: buckets(null),
      result: `Look at the ${name}`,
      reason: `Make one empty bucket for each digit, then sort by the ${name} digit only.`,
    });

    items.forEach((item, position) => {
      const digit = Math.floor(item.value / place) % 10;
      contents[digit].push(item);
      record({
        line: findLine(code, "buckets[digit].push"),
        active: [position],
        variables: { max, place, digit },
        buckets: buckets(digit),
        result: `${item.value} goes to bucket ${digit}`,
        reason:
          item.value < place
            ? `${item.value} has no ${name} digit, so it counts as 0.`
            : `The ${name} digit of ${item.value} is ${digit}.`,
      });
    });

    contents.flat().forEach((item, k) => (items[k] = item));
    record({
      line: findLine(code, "values[k++] = value"),
      variables: { max, place, digit: null },
      buckets: buckets(null),
      result: "Collect",
      reason: `Empty the buckets from 0 to 9, keeping their order. The array is now sorted by its last ${String(place).length === 1 ? "digit" : `${String(place).length} digits`}.`,
    });
  }

  return finish(findLine(code, "return values"));
}

export const radixSort: SortAlgorithm = {
  checkInput(values) {
    const negative = values.find((value) => value < 0);
    if (negative !== undefined) {
      return `This radix sort reads digits, so it cannot place ${negative}. Use 0 or bigger.`;
    }
  },
  createSteps,
  askAbout: (steps) =>
    collectQuestions(
      steps.map(({ items, active, variables: { place, digit } }) => {
        if (digit == null || place == null) return {}; // not a step that reads a digit
        const { value } = items[active[0]];
        return { ask: ask(`Look at the ${placeNames[place]} digit of ${value}. Which bucket?`, [digit, ...[...String(value)].map(Number), 0].slice(0, 4), digit) };
      }),
    ),
};
