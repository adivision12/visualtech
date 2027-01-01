import { ask } from "../../../lib/questions.ts";
import { lesson, numbers, pairs } from "../lesson.ts";

const show = (list: number[][]) => list.map(([a, b]) => `${a}–${b}`);
const validPairs = ({ intervals }: { intervals: number[][] }) =>
  intervals.some(([a, b]) => a >= b) ? "Each start must be smaller than its end, for example 1-3." : undefined;

export const greedy = {
  "merge-intervals": lesson({
    input: { intervals: pairs("Intervals") },
    check: validPairs,
    run({ intervals }, step) {
      intervals.sort((a, b) => a[0] - b[0]);
      const merged: number[][] = [];
      const rows = (i: number | null) => [
        { title: "Sorted intervals", cells: show(intervals), look: "chips" as const, active: i === null ? [] : [i] },
        { title: "Result", cells: show(merged), look: "chips" as const, done: merged.length ? [merged.length - 1] : [] },
      ];
      step("intervals.sort", "Sort by start", "Now overlapping intervals stand next to each other.", rows(null));
      merged.push([...intervals[0]]);
      step("const merged", `Take ${show([intervals[0]])}`, "The first one has nothing to overlap with yet.", rows(0));
      intervals.slice(1).forEach(([start, end], k) => {
        const last = merged.at(-1)!;
        const oldEnd = last[1];
        const overlap = start <= oldEnd;
        if (overlap) last[1] = Math.max(oldEnd, end);
        else merged.push([start, end]);
        step(overlap ? "last[1] = Math.max" : "merged.push", overlap ? `${start} ≤ ${oldEnd}, overlap` : `${start} > ${oldEnd}, a gap`, overlap ? `The last interval now ends at ${last[1]}.` : "It starts after the last one ends, so add it.", rows(k + 1), { start, end }, ask(`Next is ${start}–${end}. The last one ends at ${oldEnd}. What happens?`, ["Merge them", "Keep apart"], overlap ? "Merge them" : "Keep apart"));
      });
      step("return merged", `${merged.length} left`, "No two of them overlap.", rows(null));
      return merged;
    },
  }),

  "activity-selection": lesson({
    input: { intervals: pairs("Activities (start-end)") },
    check: validPairs,
    run({ intervals }, step) {
      intervals.sort((a, b) => a[1] - b[1]);
      const chosen: number[][] = [];
      const picked: number[] = [];
      let free = -Infinity;
      const rows = (i: number | null) => [
        { title: "Sorted by end", cells: show(intervals), look: "chips" as const, active: i === null ? [] : [i], done: picked },
        { title: "Chosen", cells: show(chosen), look: "chips" as const },
      ];
      step("intervals.sort", "Sort by end time", "The one that finishes first comes first.", rows(null));
      intervals.forEach(([start, end], i) => {
        const fits = start >= free;
        const before = free;
        if (fits) {
          chosen.push([start, end]);
          picked.push(i);
          free = end;
        }
        step(fits ? "chosen.push" : "start >= free", fits ? `Take ${start}–${end}` : `Skip ${start}–${end}`, fits ? `You are free again at ${end}.` : `It starts at ${start}, but you are busy until ${before}.`, rows(fits ? null : i), { start, end, free }, i === 0 ? undefined : ask(`Next is ${start}–${end}. You are busy until ${before}. What happens?`, ["Take it", "Skip it"], fits ? "Take it" : "Skip it"));
      });
      step("return chosen", `${chosen.length} activit${chosen.length === 1 ? "y" : "ies"}`, "No other choice fits in more.", rows(null));
      return chosen;
    },
  }),

  "jump-game": lesson({
    input: { jumps: numbers("Longest jump from each place", { min: 0 }) },
    run({ jumps }, step) {
      let reach = 0;
      const last = jumps.length - 1;
      for (let i = 0; i < jumps.length; i++) {
        if (i > reach) {
          step("i > reach", `Stuck before index ${i}`, `The furthest you can get is index ${reach}.`, [{ cells: jumps, range: [0, reach], active: [i], pointers: { i } }], { i, reach });
          return false;
        }
        const old = reach;
        reach = Math.max(reach, i + jumps[i]);
        step("reach = Math.max", `From ${i} you reach ${i + jumps[i]}`, reach > old ? `Your furthest reach grows from ${old} to ${reach}.` : `That is not further than ${old}.`, [{ cells: jumps, range: [0, Math.min(reach, last)], active: [i], links: jumps.map((_, k) => (k === i && jumps[i] > 0 ? Math.min(i + jumps[i], last) : null)), pointers: { i } }], { i, reach }, ask(`Your reach is index ${old}. From index ${i} you can jump ${jumps[i]}. What is your reach now?`, [reach, old, i + jumps[i]], reach));
      }
      step("return true", "You can reach the end", "No index was ever out of reach.", [{ cells: jumps, done: [last] }], { reach });
      return true;
    },
  }),

  "gas-station": lesson({
    input: { gains: numbers("Fuel gained minus fuel used at each station", { min: -9, max: 8 }) },
    run({ gains }, step) {
      let start = 0;
      let tank = 0;
      let total = 0;
      gains.forEach((gain, i) => {
        tank += gain;
        total += gain;
        const dry = tank < 0;
        const level = tank;
        const from = start;
        if (dry) {
          start = i + 1;
          tank = 0;
        }
        step(dry ? "start = i + 1" : "tank += gains[i]", dry ? `Tank at ${level}, empty` : `Tank at ${level}`, dry ? `No station from ${from} to ${i} can be the start.${i + 1 < gains.length ? ` Try index ${start}.` : ""}` : "There is enough fuel to go on.", [{ cells: gains, active: [i], range: [from, gains.length - 1], pointers: { i } }], { start, tank, total }, i + 1 === gains.length ? undefined : ask(`The tank has ${level - gain}, and this station changes it by ${gain}. What now?`, ["Go on", "New start"], dry ? "New start" : "Go on"));
      });
      const possible = total >= 0;
      step("return total", possible ? `Start at index ${start}` : "Not possible", possible ? `The total is ${total}, so there is enough fuel for the whole circle.` : `The total is ${total}, so there is not enough fuel anywhere.`, [{ cells: gains, done: possible ? [start] : [] }], { start, total });
      return possible ? start : -1;
    },
  }),
};
