import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers } from "../lesson.ts";

export const searching = {
  "linear-search": lesson({
    input: {
      values: numbers("Array"),
      target: number("Number to find", { min: -99 }),
    },
    run({ values, target }, step) {
      for (let i = 0; i < values.length; i++) {
        const found = values[i] === target;
        step(
          "values[i] === target",
          found ? `${values[i]} = ${target}, found` : `${values[i]} ≠ ${target}, move on`,
          found ? `The target is at index ${i}.` : "Not this one. Check the next number.",
          [{ cells: values, range: [i, values.length - 1], [found ? "done" : "active"]: [i], pointers: { i } }],
          { target, i }, ask(`This is ${values[i]} and we need ${target}. What now?`, ["Found it", "Move on"], found ? "Found it" : "Move on"),
        );
        if (found) return i;
      }
      step("return -1", "Not found", "Every number was checked.", [{ cells: values, range: [-1, -1] }], { target, i: null });
      return -1;
    },
  }),

  "lower-bound": lesson({
    input: {
      values: numbers("Sorted array", { sorted: true }),
      target: number("Number to place", { min: -99 }),
    },
    run({ values, target }, step) {
      let low = 0;
      let high = values.length;
      const row = (extra = {}) => [{ cells: values, range: [low, high - 1] as [number, number], ...extra }];
      step("let high", "Any position is possible", `The answer is between 0 and ${high}.`, row(), { target, low, high });
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        const smaller = values[mid] < target;
        step("const mid", `Check ${values[mid]}`, `Index ${mid} is the middle of what is left.`, row({ active: [mid], pointers: { mid } }), { target, low, high, mid });
        if (smaller) low = mid + 1;
        else high = mid;
        step(
          smaller ? "low = mid + 1" : "high = mid;",
          smaller ? `${values[mid]} < ${target}, go right` : `${values[mid]} ≥ ${target}, go left`,
          smaller ? "Too small, so the answer comes after it." : "This could be the answer, but an earlier one may exist.",
          row(),
          { target, low, high, mid }, ask(`The middle is ${values[mid]}. On which side is the place for ${target}?`, ["Left", "Right"], smaller ? "Right" : "Left"),
        );
      }
      step("return low", `Position ${low}`, low < values.length ? `${values[low]} is the first number that is not smaller than ${target}.` : `Every number is smaller than ${target}, so it belongs at the end.`, [{ cells: values, done: low < values.length ? [low] : [] }], { target, low, high });
      return low;
    },
  }),

  "jump-search": lesson({
    input: {
      values: numbers("Sorted array", { sorted: true, max: 9 }),
      target: number("Number to find", { min: -99 }),
    },
    check: ({ values }) =>
      new Set(values).size < values.length ? "Use each number only once, so there is one right index." : undefined,
    run({ values, target }, step) {
      const jump = Math.floor(Math.sqrt(values.length));
      let start = 0;
      step("const jump", `Jump by ${jump}`, `The square root of ${values.length} rounds down to ${jump}.`, [{ cells: values }], { target, jump, start });
      while (start + jump < values.length && values[start + jump] <= target) {
        start += jump;
        step("start += jump", `Jump to ${values[start]}`, `${values[start]} is not bigger than ${target}, so everything before it can be skipped.`, [{ cells: values, active: [start], links: values.map((_, k) => (k === start - jump ? start : null)), range: [start, values.length - 1], pointers: { start } }], { target, jump, start }, ask(`The next jump lands on ${values[start]} and we need ${target}. What now?`, ["Jump", "Search here"], "Jump"));
      }
      const end = Math.min(start + jump, values.length - 1);
      for (let i = start; i <= end; i++) {
        const found = values[i] === target;
        step("values[i] === target", found ? `${values[i]} = ${target}, found` : `${values[i]} ≠ ${target}`, found ? `The target is at index ${i}.` : "Check the next one in this small part.", [{ cells: values, range: [start, end], [found ? "done" : "active"]: [i], pointers: { i } }], { target, jump, start, i }, i === start && start + jump < values.length ? ask(`The next jump lands on ${values[start + jump]} and we need ${target}. What now?`, ["Jump", "Search here"], "Search here") : undefined);
        if (found) return i;
      }
      step("return -1", "Not found", "The only part that could hold it does not.", [{ cells: values, range: [-1, -1] }], { target, jump, start });
      return -1;
    },
  }),

  "shell-sort": lesson({
    input: { values: numbers("Array to sort") },
    run({ values }, step) {
      for (let gap = Math.floor(values.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
        step("for (let gap", `Gap is ${gap}`, gap === 1 ? "Now compare direct neighbours." : `Compare numbers that are ${gap} places apart.`, [{ look: "bars" as const, cells: values }], { gap });
        for (let i = gap; i < values.length; i++) {
          const key = values[i];
          let j = i;
          const other = values[i - gap];
          const from = i;
          while (j >= gap && values[j - gap] > key) {
            values[j] = values[j - gap];
            j -= gap;
          }
          values[j] = key;
          const moved = j !== from;
          step(moved ? "values[j] = key" : "values[j - gap] > key", moved ? `${key} moves to index ${j}` : `${other} ≤ ${key}, keep`, moved ? `Bigger numbers each moved ${gap} to the right to make room.` : "This pair is already in order.", [{ look: "bars" as const, cells: values, active: moved ? [j] : [i - gap, i] }], { gap, i, key, j }, ask(`${key} stands ${gap === 1 ? "right" : `${gap} places`} after ${other}. What happens to ${key}?`, ["It moves", "It stays"], moved ? "It moves" : "It stays"));
        }
      }
      step("return values", "Sorted", "The round with gap 1 leaves everything in order.", [{ look: "bars" as const, cells: values, done: values.map((_, i) => i) }]);
      return values;
    },
  }),
};
