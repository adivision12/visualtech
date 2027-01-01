import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers } from "../lesson.ts";

export const arrays = {
  "find-maximum": lesson({
    input: { values: numbers("Array") },
    run({ values }, step) {
      let max = values[0];
      let at = 0;
      step("let max", `Start with ${max}`, "Nothing else has been seen yet, so it is the biggest so far.", [{ look: "bars" as const, cells: values, done: [0] }], { max });
      for (let i = 1; i < values.length; i++) {
        const bigger = values[i] > max;
        const old = max;
        if (bigger) {
          max = values[i];
          at = i;
        }
        step("values[i] > max", bigger ? `${values[i]} > ${old}, new max` : `${values[i]} ≤ ${old}, keep`, bigger ? `${values[i]} is the biggest so far.` : `${old} is still the biggest.`, [{ look: "bars" as const, cells: values, active: bigger ? [] : [i], done: [at], pointers: { i } }], { i, max }, ask(`Next is ${values[i]}. The biggest so far is ${old}. What happens?`, ["New max", "Keep"], bigger ? "New max" : "Keep"));
      }
      step("return max", `The maximum is ${max}`, "Every number was compared once.", [{ look: "bars" as const, cells: values, done: [at] }], { max });
      return max;
    },
  }),

  "reverse-array": lesson({
    input: { values: numbers("Array") },
    run({ values }, step) {
      let left = 0;
      let right = values.length - 1;
      const done: number[] = [];
      step("let right", "Point at both ends", "These two numbers will trade places first.", [{ cells: values, pointers: { left, right } }], { left, right });
      while (left < right) {
        [values[left], values[right]] = [values[right], values[left]];
        done.push(left, right);
        step("[values[left], values[right]]", `Swap ${values[right]} and ${values[left]}`, "Both are now in their final place.", [{ cells: values, active: [left, right], pointers: { left, right } }], { left, right });
        left++;
        right--;
      }
      step("return values", "Reversed", values.length % 2 ? "The middle number stays where it is." : "The pointers have crossed, so every pair was swapped.", [{ cells: values, done: values.map((_, i) => i) }], { left, right });
      return values;
    },
  }),

  "rotate-array": lesson({
    input: { values: numbers("Array"), k: number("Places to move right", { min: 0, max: 99 }) },
    run({ values, k: given }, step) {
      const n = values.length;
      const k = given % n;
      const flip = (left: number, right: number) => {
        while (left < right) {
          [values[left], values[right]] = [values[right], values[left]];
          left++;
          right--;
        }
      };
      const span = (from: number, to: number) => values.map((_, i) => i).slice(from, to + 1);
      step("k = k %", `Move by ${k}`, given === k ? `${given} is smaller than the length, so it stays.` : `${given} moves give the same result as ${k}.`, [{ cells: values }], { k });
      flip(0, n - 1);
      step("reverse(values, 0, values.length - 1)", "Flip everything", `The last ${k} numbers are now at the front, but backwards.`, [{ cells: values, active: span(0, n - 1) }], { k });
      flip(0, k - 1);
      step("reverse(values, 0, k - 1)", "Flip the first part", k > 1 ? `The first ${k} numbers are in the right order again.` : "There is nothing to turn around in this part.", [{ cells: values, active: span(0, k - 1) }], { k });
      flip(k, n - 1);
      step("reverse(values, k, values.length - 1)", "Flip the rest", "The other numbers are in the right order again too.", [{ cells: values, active: span(k, n - 1) }], { k });
      step("return values", "Rotated", `Every number moved ${k} to the right, going round at the end.`, [{ cells: values, done: span(0, n - 1) }], { k });
      return values;
    },
  }),

  "remove-duplicates": lesson({
    input: { values: numbers("Sorted array", { sorted: true }) },
    run({ values }, step) {
      let write = 1;
      const kept = () => Array.from({ length: write }, (_, i) => i);
      // The code compares with the number before it, which may be overwritten,
      // but only by the same number or by one already read.
      step("let write", `Keep ${values[0]}`, "The first number is always new.", [{ cells: values, done: kept(), pointers: { write: Math.min(write, values.length - 1) } }], { write });
      for (let read = 1; read < values.length; read++) {
        const value = values[read];
        const before = values[read - 1];
        const isNew = value !== before;
        if (isNew) {
          values[write] = value;
          write++;
        }
        step(isNew ? "values[write] = values[read]" : "values[read] !== values[read - 1]", isNew ? `${value} is new, write it` : `${value} again, skip`, isNew ? `It goes to index ${write - 1}.` : "It equals the number before it.", [{ cells: values, active: [read], done: kept(), pointers: { read } }], { read, write }, ask(`Next is ${value}. The number before it is ${before}. What happens?`, ["Write it", "Skip it"], isNew ? "Write it" : "Skip it"));
      }
      step("return values.slice", `${write} left`, "Only the first part counts. What comes after it is left over.", [{ cells: values, done: kept(), range: [0, write - 1] }], { write });
      return values.slice(0, write);
    },
  }),

  "move-zeroes": lesson({
    input: { values: numbers("Array") },
    run({ values }, step) {
      let write = 0;
      for (let read = 0; read < values.length; read++) {
        const value = values[read];
        if (value === 0) {
          step("values[read] !== 0", "0, leave it", "The write pointer waits here for a real number.", [{ cells: values, active: [read], pointers: { write, read } }], { write, read });
          continue;
        }
        const target = write;
        [values[write], values[read]] = [values[read], values[write]];
        write++;
        step("[values[write], values[read]]", target === read ? `${value} stays` : `${value} moves to index ${target}`, target === read ? `No zero stands before it yet, so it keeps index ${target}.` : "It trades places with the first zero.", [{ cells: values, active: [target], pointers: { read } }], { write, read }, ask(`Next is ${value}. At which index does it end up?`, [target, read, values.length - 1], target));
      }
      step("return values", "Zeros are last", `The first ${write} places hold the other numbers in their old order.`, [{ cells: values, done: values.map((_, i) => i) }], { write });
      return values;
    },
  }),
};
