import { ask } from "../../../lib/questions.ts";
import { lesson, number, words } from "../lesson.ts";

export const recursion = {
  factorial: lesson({
    input: { n: number("Number", { min: 0, max: 8 }) },
    run({ n }, step) {
      const calls: string[] = [];
      const row = (extra = {}) => [{ title: "Waiting calls (newest on the right)", cells: [...calls], look: "stack" as const, ...extra }];
      const factorial = (value: number): number => {
        calls.push(`f(${value})`);
        const at = calls.length - 1;
        if (value <= 1) {
          step("n <= 1", `f(${value}) returns 1`, "This is the smallest case, so it needs no other call.", row({ done: [at] }), { n: value });
          calls.pop();
          return 1;
        }
        step("return n * factorial", `f(${value}) waits`, `It needs f(${value - 1}) before it can multiply.`, row({ active: [at] }), { n: value });
        const rest = factorial(value - 1);
        step("return n * factorial", `${value} × ${rest} = ${value * rest}`, `f(${value - 1}) returned ${rest}, so f(${value}) can finish.`, row({ done: [at] }), { n: value }, ask(`f(${value - 1}) gives back ${rest}. What does f(${value}) return?`, [value * rest, value + rest, rest], value * rest));
        calls.pop();
        return value * rest;
      };
      return factorial(n);
    },
  }),

  "tower-of-hanoi": lesson({
    input: { n: number("Number of discs", { min: 1, max: 4 }) },
    harness: { args: ({ n }) => [n, "A", "C", "B"] },
    run({ n }, step) {
      const pegs: Record<string, number[]> = { A: Array.from({ length: n }, (_, i) => n - i), B: [], C: [] };
      const moves: string[] = [];
      const rows = (peg?: string) =>
        Object.entries(pegs).map(([name, discs]) => ({
          title: `Peg ${name}`,
          look: "pegs" as const,
          cells: discs,
          active: name === peg ? [discs.length - 1] : [],
          done: name === "C" && discs.length === n ? discs.map((_, i) => i) : [],
        }));
      step("function hanoi", "All discs on A", `Bigger numbers are bigger discs. The goal is to bring all ${n} to C.`, rows(), { moves: 0 });
      const move = (count: number, from: string, to: string, spare: string) => {
        if (count === 0) return;
        move(count - 1, from, spare, to);
        const disc = pegs[from].pop()!;
        pegs[to].push(disc);
        moves.push(from + to);
        step("moves.push", `Disc ${disc}: ${from} to ${to}`, pegs[to].length === 1 ? "The peg was empty, so any disc may go there." : `It lies on disc ${pegs[to].at(-2)}, which is bigger.`, rows(to), { moves: moves.length }, ask("Which disc moves next?", Array.from({ length: n }, (_, i) => i + 1), disc));
        move(count - 1, spare, to, from);
      };
      move(n, "A", "C", "B");
      return moves;
    },
  }),

  "hash-table": lesson({
    input: { keys: words("Words to store"), find: words("Word to find", { max: 1 }) },
    harness: {
      call: "(keys, [find]) => { const table = new HashTable(); keys.forEach((key) => table.add(key)); return table.has(find); }",
    },
    run({ keys, find: [find] }, step) {
      const buckets: string[][] = Array.from({ length: 5 }, () => []);
      const sumOf = (key: string) => [...key].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
      const rows = (active?: number, done?: number) => [
        { title: "Buckets", cells: buckets.map((bucket, i) => `${i}: ${bucket.join(", ")}`), look: "chips" as const, active: active === undefined ? [] : [active], done: done === undefined ? [] : [done] },
      ];
      step("buckets = Array", "Five empty buckets", "Each one can hold several keys.", rows());
      for (const key of keys) {
        const at = sumOf(key) % 5;
        step("return sum % 5", `${key} → bucket ${at}`, `Its letter codes add up to ${sumOf(key)}. Divided by 5, that leaves ${at}.`, rows(at), { sum: sumOf(key), bucket: at }, ask(`The letters of ${key} add up to ${sumOf(key)}, and there are 5 buckets. Which one?`, [at, (at + 1) % 5, (at + 3) % 5], at));
        const shared = buckets[at].length > 0;
        if (!buckets[at].includes(key)) buckets[at].push(key);
        step("bucket.push(key)", `Store ${key}`, shared ? "The bucket already had a key. That is a collision, and keeping a list solves it." : "The bucket was empty.", rows(at), { sum: sumOf(key), bucket: at });
      }
      const at = sumOf(find) % 5;
      const found = buckets[at].includes(find);
      step("this.buckets[this.hash(key)].includes", found ? `Found ${find}` : `${find} is not here`, `Only bucket ${at} was checked. The others cannot hold it.`, rows(found ? undefined : at, found ? at : undefined), { sum: sumOf(find), bucket: at }, ask(`Now look for ${find}. How many buckets do we check?`, [1, 5], 1));
      return found;
    },
  }),
};
