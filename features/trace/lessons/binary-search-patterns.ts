import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers } from "../lesson.ts";

export const binarySearchPatterns = {
  "search-rotated-array": lesson({
    input: { values: numbers("Rotated sorted array"), target: number("Number to find", { min: -99 }) },
    check({ values }) {
      const breaks = values.filter((v, i) => i > 0 && v < values[i - 1]).length;
      if (new Set(values).size < values.length) return "Use each number only once.";
      return breaks > 1 || (breaks === 1 && values.at(-1)! > values[0]) ? "Take a sorted array and move its end to the front, for example 15, 18, 2, 5, 7." : undefined;
    },
    run({ values, target }, step) {
      let low = 0;
      let high = values.length - 1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const rows = (extra: object) => [{ cells: values, range: [low, high] as [number, number], pointers: { low, mid, high }, ...extra }];
        const vars = { target, low, mid, high };
        if (values[mid] === target) {
          step("values[mid] === target", `Found ${target}`, `It is at index ${mid}.`, rows({ done: [mid] }), vars);
          return mid;
        }
        const leftSorted = values[low] <= values[mid];
        const [from, to] = leftSorted ? [values[low], values[mid]] : [values[mid], values[high]];
        const inside = leftSorted ? from <= target && target < to : from < target && target <= to;
        step(leftSorted ? "values[low] <= values[mid]" : "values[mid] < target &&", `${from} to ${to} is in order`, `${target} ${inside ? "belongs in" : "is not in"} that part, so ${inside ? "keep it" : "search the other side"}.`, rows({ active: [mid] }), vars, ask(`The middle is ${values[mid]}, and ${from} to ${to} is in order. Where can ${target} be?`, ["Left", "Right"], leftSorted === inside ? "Left" : "Right"));
        if (leftSorted === inside) high = mid - 1;
        else low = mid + 1;
      }
      step("return -1", "Not found", "Nothing is left to check.", [{ cells: values, range: [-1, -1] }], { target });
      return -1;
    },
  }),

  "find-peak": lesson({
    input: { values: numbers("Array") },
    check: ({ values }) => (values.some((v, i) => v === values[i - 1]) ? "Neighbouring numbers must be different." : undefined),
    run({ values }, step) {
      let low = 0;
      let high = values.length - 1;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        const up = values[mid] < values[mid + 1];
        step(up ? "low = mid + 1" : "high = mid;", `${values[mid]} ${up ? "<" : ">"} ${values[mid + 1]}, going ${up ? "up" : "down"}`, up ? "A peak must be to the right." : "A peak is here or to the left.", [{ look: "bars" as const, cells: values, range: [low, high], active: [mid, mid + 1], pointers: { mid } }], { low, mid, high }, ask(`The middle is ${values[mid]} and the next one is ${values[mid + 1]}. Where is a peak?`, ["On the right", "Here or left"], up ? "On the right" : "Here or left"));
        if (up) low = mid + 1;
        else high = mid;
      }
      step("return low", `${values[low]} is a peak`, `It is at index ${low}, and no neighbour is bigger.`, [{ look: "bars" as const, cells: values, done: [low] }], { low, high });
      return low;
    },
  }),

  "square-root": lesson({
    input: { n: number("Number", { min: 0 }) },
    run({ n }, step) {
      let low = 0;
      let high = n;
      let answer = 0;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const fits = mid * mid <= n;
        step(fits ? "answer = mid" : "high = mid - 1", `${mid} × ${mid} = ${mid * mid}, ${fits ? "fits" : "too big"}`, fits ? `Remember ${mid} and try something bigger.` : "Try something smaller.", [{ hideIndexes: true, cells: [low, mid, high], [fits ? "done" : "active"]: [1], pointers: { low: 0, mid: 1, high: 2 } }], { n, answer: fits ? mid : answer }, ask(`${mid} × ${mid} is ${mid * mid}, and ${n} is the limit. What do we try next?`, ["Smaller", "Bigger"], fits ? "Bigger" : "Smaller"));
        if (fits) {
          answer = mid;
          low = mid + 1;
        } else high = mid - 1;
      }
      step("return answer", `The answer is ${answer}`, `${answer} × ${answer} is not above ${n}, but ${answer + 1} × ${answer + 1} is.`, [{ hideIndexes: true, cells: ["", answer, ""], done: [1] }], { n, answer });
      return answer;
    },
  }),
};
