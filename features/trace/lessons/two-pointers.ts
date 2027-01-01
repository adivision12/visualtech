import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers, text } from "../lesson.ts";

export const twoPointers = {
  "pair-with-sum": lesson({
    input: { values: numbers("Sorted array", { sorted: true }), target: number("Sum to reach", { min: -198 }) },
    run({ values, target }, step) {
      let left = 0;
      let right = values.length - 1;
      while (left < right) {
        const sum = values[left] + values[right];
        const rows = (extra: object) => [{ cells: values, range: [left, right] as [number, number], pointers: { left, right }, ...extra }];
        if (sum === target) {
          step("sum === target", `${values[left]} + ${values[right]} = ${target}`, "This is the pair.", rows({ done: [left, right] }), { target, sum });
          return [left, right];
        }
        const small = sum < target;
        step(small ? "left++" : "right--", `${values[left]} + ${values[right]} = ${sum}, too ${small ? "small" : "big"}`, small ? "Move left to get a bigger number." : "Move right to get a smaller number.", rows({ active: [left, right] }), { target, sum }, ask(`${values[left]} + ${values[right]} is ${sum} and we need ${target}. Which one moves?`, ["Left pointer", "Right pointer"], small ? "Left pointer" : "Right pointer"));
        if (small) left++;
        else right--;
      }
      step("return []", "No such pair", "The pointers met, so every useful pair was tried.", [{ cells: values, range: [-1, -1] }], { target });
      return [];
    },
  }),

  "container-with-most-water": lesson({
    input: { heights: numbers("Wall heights", { min: 0, max: 8 }) },
    run({ heights }, step) {
      let left = 0;
      let right = heights.length - 1;
      let best = 0;
      let bestPair: number[] = [];
      while (left < right) {
        const height = Math.min(heights[left], heights[right]);
        const water = height * (right - left);
        const better = water > best;
        if (better) {
          best = water;
          bestPair = [left, right];
        }
        const moveLeft = heights[left] < heights[right];
        step("best = Math.max", `${height} × ${right - left} = ${water}${better ? ", new best" : ""}`, `The ${heights[left] === heights[right] ? "walls are equal, so move the right one" : `${moveLeft ? "left" : "right"} wall is shorter, so move it`} next.`, [{ look: "bars" as const, cells: heights, active: [left, right], area: [left, right, height], pointers: { left, right } }], { height, width: right - left, best }, heights[left] === heights[right] ? undefined : ask(`The walls are ${heights[left]} and ${heights[right]} high. Which one moves next?`, ["Left wall", "Right wall"], moveLeft ? "Left wall" : "Right wall"));
        if (moveLeft) left++;
        else right--;
      }
      step("return best", `The best is ${best}`, bestPair.length ? `It is held by the walls at index ${bestPair[0]} and ${bestPair[1]}.` : "No pair of walls can hold water.", [{ look: "bars" as const, cells: heights, done: bestPair, area: [bestPair[0] ?? 0, bestPair[1] ?? 0, bestPair.length ? Math.min(heights[bestPair[0]], heights[bestPair[1]]) : 0] }], { best });
      return best;
    },
  }),

  "three-sum": lesson({
    input: { values: numbers("Array", { max: 7 }) },
    run({ values }, step) {
      values.sort((a, b) => a - b);
      const triples: number[][] = [];
      const answers = () => ({ title: "Found", cells: triples.map((t) => t.join(", ")), look: "chips" as const });
      step("values.sort", "Sort first", "Two pointers only work on sorted numbers.", [{ cells: values }, answers()]);
      for (let i = 0; i < values.length - 2; i++) {
        if (i > 0 && values[i] === values[i - 1]) {
          step("values[i] === values[i - 1]) continue", `Skip ${values[i]}`, "It equals the number before it, so it would repeat the same answers.", [{ cells: values, active: [i], pointers: { i } }, answers()], { i });
          continue;
        }
        let left = i + 1;
        let right = values.length - 1;
        while (left < right) {
          const sum = values[i] + values[left] + values[right];
          const at = [i, left, right];
          const pointers = { i, left, right };
          if (sum === 0) triples.push([values[i], values[left], values[right]]);
          step(sum < 0 ? "sum < 0" : sum > 0 ? "sum > 0" : "triples.push", `Sum is ${sum}`, sum < 0 ? "Too small, so move left." : sum > 0 ? "Too big, so move right." : "This is an answer. Move on to look for others.", [{ cells: values, [sum === 0 ? "done" : "active"]: at, pointers }, answers()], { sum }, ask(`${at.map((k) => (values[k] < 0 ? `(${values[k]})` : values[k])).join(" + ")} is ${sum}, and we need 0. What now?`, ["Left pointer", "Right pointer", "Save it"], sum < 0 ? "Left pointer" : sum > 0 ? "Right pointer" : "Save it"));
          if (sum < 0) left++;
          else if (sum > 0) right--;
          else {
            left++;
            while (left < right && values[left] === values[left - 1]) left++;
          }
        }
      }
      step("return triples", `${triples.length} found`, "Every number had its turn as the fixed one.", [{ cells: values }, answers()]);
      return triples;
    },
  }),

  "sort-three-colours": lesson({
    input: { values: numbers("Array of 0, 1 and 2", { min: 0 }) },
    check: ({ values }) => (values.some((v) => v > 2) ? "Use only 0, 1 and 2." : undefined),
    run({ values }, step) {
      let low = 0;
      let mid = 0;
      let high = values.length - 1;
      const done = () => values.map((_, i) => i).filter((i) => i < low || i > high);
      while (mid <= high) {
        const value = values[mid];
        const at = mid;
        if (value === 0) {
          [values[low], values[mid]] = [values[mid], values[low]];
          low++;
          mid++;
          step("[values[low], values[mid]]", "0 goes to the front", "The zone of 0s grows by one.", [{ cells: values, active: [at], done: done(), pointers: { mid: at } }], { low, mid, high }, ask(`Next is ${value}. Where does it go?`, ["To the front", "It stays", "To the back"], "To the front"));
        } else if (value === 1) {
          mid++;
          step("values[mid] === 1", "1 stays", "It belongs in the middle, so look at the next one.", [{ cells: values, active: [at], done: done(), pointers: { mid: at } }], { low, mid, high }, ask(`Next is ${value}. Where does it go?`, ["To the front", "It stays", "To the back"], "It stays"));
        } else {
          [values[mid], values[high]] = [values[high], values[mid]];
          high--;
          step("[values[mid], values[high]]", "2 goes to the back", "The zone of 2s grows by one. Check what came back in its place.", [{ cells: values, active: high >= at ? [at] : [], done: done(), pointers: { mid: at } }], { low, mid, high }, ask(`Next is ${value}. Where does it go?`, ["To the front", "It stays", "To the back"], "To the back"));
        }
      }
      step("return values", "Sorted", "The zones have met, so nothing is left to check.", [{ cells: values, done: values.map((_, i) => i) }], { low, mid, high });
      return values;
    },
  }),

  "trapping-rain-water": lesson({
    input: { heights: numbers("Wall heights", { min: 0 }) },
    run({ heights }, step) {
      let left = 0;
      let right = heights.length - 1;
      let leftMax = 0;
      let rightMax = 0;
      let water = 0;
      const above = heights.map(() => 0);
      const rows = (active: number[], pointers = {}) => [
        { title: "Walls and water", look: "bars" as const, cells: heights, water: above, active, pointers },
      ];
      step("let water", "Start at both ends", "No wall has been passed yet.", rows([], { left, right }), { leftMax, rightMax, water });
      while (left < right) {
        const fromLeft = heights[left] < heights[right];
        const at = fromLeft ? left : right;
        const tallest = fromLeft ? leftMax : rightMax;
        if (fromLeft) leftMax = Math.max(leftMax, heights[at]);
        else rightMax = Math.max(rightMax, heights[at]);
        const level = fromLeft ? leftMax : rightMax;
        const added = level - heights[at];
        above[at] = added;
        water += added;
        step(fromLeft ? "water += leftMax" : "water += rightMax", added ? `${level} - ${heights[at]} = ${added} water` : "No water here", added ? `The tallest wall on this side is ${level}, so water fills up to there.` : "This is the tallest wall on its side so far.", rows([at], { left, right }), { leftMax, rightMax, water }, ask(`The ${fromLeft ? "left" : "right"} wall is ${heights[at]} high. The tallest before it was ${tallest}. How much water stands here?`, [added, tallest, heights[at]], added));
        if (fromLeft) left++;
        else right--;
      }
      step("return water", `${water} in total`, "The pointers met at the tallest wall, which holds nothing above it.", rows([]), { leftMax, rightMax, water });
      return water;
    },
  }),
};

const letters = "abcdefghijklmnopqrstuvwxyz";

export const slidingWindow = {
  "maximum-window-sum": lesson({
    input: { values: numbers("Array"), size: number("Window size", { min: 1, max: 8 }) },
    check: ({ values, size }) => (size > values.length ? `The window cannot be longer than the array, which has ${values.length}.` : undefined),
    run({ values, size }, step) {
      let sum = values.slice(0, size).reduce((a, b) => a + b, 0);
      let best = sum;
      let bestEnd = size - 1;
      const span = (end: number) => Array.from({ length: size }, (_, i) => end - i);
      step("let best = sum", `First window: ${sum}`, `Add the first ${size}. It is the best so far.`, [{ cells: values, range: [0, size - 1], done: [], active: [size - 1] }], { sum, best });
      for (let end = size; end < values.length; end++) {
        const old = sum;
        sum += values[end] - values[end - size];
        const better = sum > best;
        if (better) {
          best = sum;
          bestEnd = end;
        }
        step("sum += values[end]", `${old} + ${values[end]} - ${values[end - size]} = ${sum}`, `${values[end]} enters and ${values[end - size]} leaves. ${better ? "This is a new best." : `The best is still ${best}.`}`, [{ cells: values, range: [end - size + 1, end], active: [end] }], { sum, best }, ask(`The sum is ${old}. ${values[end]} enters and ${values[end - size]} leaves. What is it now?`, [sum, old + values[end], old - values[end - size]], sum));
      }
      step("return best", `The best is ${best}`, "Every window was seen once.", [{ cells: values, done: span(bestEnd) }], { best });
      return best;
    },
  }),

  "longest-unique-substring": lesson({
    input: { word: text("Word", { allowed: letters }) },
    run({ word }, step) {
      const cells = [...word];
      const lastSeen = new Map<string, number>();
      let start = 0;
      let best = 0;
      let bestAt = [0, -1];
      const seen = () => ({ title: "Last seen at", cells: [...lastSeen].map(([l, i]) => `${l}: ${i}`), look: "chips" as const });
      cells.forEach((letter, end) => {
        const old = lastSeen.get(letter);
        const repeated = old !== undefined && old >= start;
        if (repeated) start = old + 1;
        lastSeen.set(letter, end);
        const length = end - start + 1;
        if (length > best) {
          best = length;
          bestAt = [start, end];
        }
        step(repeated ? "start = lastSeen" : "best = Math.max", repeated ? `${letter} repeats` : `Add ${letter}`, repeated ? `It was at index ${old}, so the window now starts at ${start}.` : `The window has ${length} different letter${length === 1 ? "" : "s"}.`, [{ cells, range: [start, end], active: [end], pointers: { start, end } }, seen()], { start, end, best }, ask(`Next is ${letter}. Must the window drop letters first?`, ["Yes", "No"], repeated ? "Yes" : "No"));
      });
      step("return best", `The longest is ${best}`, `One such part is "${word.slice(bestAt[0], bestAt[1] + 1)}".`, [{ cells, done: cells.map((_, i) => i).slice(bestAt[0], bestAt[1] + 1) }, seen()], { best });
      return best;
    },
  }),

  "shortest-subarray-with-sum": lesson({
    input: { values: numbers("Array of positive numbers", { min: 1 }), target: number("Sum to reach", { min: 1 }) },
    run({ values, target }, step) {
      let start = 0;
      let sum = 0;
      let best = Infinity;
      let bestAt: number[] = [];
      const show = () => (best === Infinity ? null : best);
      for (let end = 0; end < values.length; end++) {
        sum += values[end];
        step("sum += values[end]", `Add ${values[end]}, sum ${sum}`, sum >= target ? "That is enough, so try to make it shorter." : `Still below ${target}, so keep growing.`, [{ cells: values, active: [end], range: [start, end], pointers: { start, end } }], { target, sum, best: show() }, end === 0 ? undefined : ask(`The sum is ${sum - values[end]} and we need ${target}. What now?`, ["Add next", "Drop first"], "Add next"));
        while (sum >= target) {
          if (end - start + 1 < best) {
            best = end - start + 1;
            bestAt = Array.from({ length: best }, (_, i) => start + i);
          }
          const out = values[start];
          sum -= out;
          start++;
          step("sum -= values[start]", `Drop ${out}, sum ${sum}`, `That window worked. The shortest so far has ${best}.`, [{ cells: values, active: [start - 1], range: [start, end], pointers: { end } }], { target, sum, best: show() }, ask(`The sum is ${sum + out} and we need ${target}. What now?`, ["Add next", "Drop first"], "Drop first"));
        }
      }
      step("return best === Infinity", best === Infinity ? "Not possible" : `The shortest has ${best}`, best === Infinity ? `Even all numbers together stay below ${target}, so the answer is 0.` : `The green numbers add up to at least ${target}.`, [{ cells: values, done: bestAt }], { target, best: show() });
      return best === Infinity ? 0 : best;
    },
  }),
};
