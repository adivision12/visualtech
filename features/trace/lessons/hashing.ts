import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers, words } from "../lesson.ts";

const chips = (title: string, map: Map<number | string, unknown>, sign = "→") => ({
  title,
  cells: [...map].map(([key, value]) => `${key} ${sign} ${value}`),
  look: "chips" as const,
});

export const hashing = {
  "two-sum": lesson({
    input: { values: numbers("Array"), target: number("Sum to reach", { min: -198 }) },
    run({ values, target }, step) {
      const seen = new Map<number, number>();
      for (let i = 0; i < values.length; i++) {
        const need = target - values[i];
        const partner = seen.get(need);
        if (partner !== undefined) {
          step("seen.has(need)", `${need} + ${values[i]} = ${target}`, `${need} was seen at index ${partner}.`, [{ cells: values, done: [partner, i], pointers: { i } }, chips("Seen: number → index", seen)], { target, need }, ask(`Next is ${values[i]}, and we need ${target} in total. Did we see its partner?`, ["Yes", "No"], "Yes"));
          return [partner, i];
        }
        seen.set(values[i], i);
        step("seen.set", `${values[i]} needs ${need}`, `${need} has not been seen, so remember ${values[i]}.`, [{ cells: values, active: [i], pointers: { i } }, chips("Seen: number → index", seen)], { target, need }, ask(`Next is ${values[i]}, and we need ${target} in total. Did we see its partner?`, ["Yes", "No"], "No"));
      }
      step("return []", "No such pair", "No number found its partner.", [{ cells: values }, chips("Seen: number → index", seen)], { target });
      return [];
    },
  }),

  "group-anagrams": lesson({
    input: { words: words("Words") },
    run({ words }, step) {
      const groups = new Map<string, string[]>();
      const rows = (i?: number) => [
        { title: "Words", cells: words, look: "chips" as const, active: i === undefined ? [] : [i] },
        { title: "Groups", cells: [...groups].map(([key, group]) => `${key}: ${group.join(" ")}`), look: "chips" as const },
      ];
      words.forEach((word, i) => {
        const key = [...word].sort().join("");
        const isNew = !groups.has(key);
        if (isNew) groups.set(key, []);
        groups.get(key)!.push(word);
        step("push(word)", `${word} → ${key}`, isNew ? "No group has this key yet, so start one." : "This key already has a group, so join it.", rows(i), { key }, ask(`Next is ${word}. Does it join a group or start one?`, ["Join a group", "Start one"], isNew ? "Start one" : "Join a group"));
      });
      step("return [...groups", `${groups.size} group${groups.size === 1 ? "" : "s"}`, "Each word was handled once.", rows());
      return [...groups.values()];
    },
  }),

  "longest-consecutive-run": lesson({
    input: { values: numbers("Array") },
    run({ values }, step) {
      const all = new Set(values);
      const list = [...all];
      let best = 0;
      let bestRun: number[] = [];
      const at = (run: number[]) => run.map((n) => list.indexOf(n));
      step("new Set", "Put them in a set", "Now we can ask whether any number is here, in one step.", [{ cells: list }], { best });
      for (const value of list) {
        if (all.has(value - 1)) {
          step("continue", `Skip ${value}`, `${value - 1} is also here, so ${value} is not the start of a run.`, [{ cells: list, active: at([value]) }], { best }, ask(`Look at ${value}. Does a run start here?`, ["Yes", "No"], "No"));
          continue;
        }
        const run = [value];
        while (all.has(value + run.length)) run.push(value + run.length);
        if (run.length > best) {
          best = run.length;
          bestRun = run;
        }
        step("length++", `${run.join(", ")}`, `${value} starts a run of ${run.length}. The next number, ${value + run.length}, is missing.`, [{ cells: list, done: at(run) }], { length: run.length, best }, ask(`Look at ${value}. Does a run start here?`, ["Yes", "No"], "Yes"));
      }
      step("return best", `The longest is ${best}`, `The run is ${bestRun.join(", ")}.`, [{ cells: list, done: at(bestRun) }], { best });
      return best;
    },
  }),

  "prefix-sum": lesson({
    input: { values: numbers("Array", { max: 7 }), from: number("From index", { min: 0, max: 6 }), to: number("To index", { min: 0, max: 6 }) },
    check: ({ values, from, to }) => (from > to ? "The from index must not be after the to index." : to >= values.length ? `The last index is ${values.length - 1}.` : undefined),
    run({ values, from, to }, step) {
      const prefix = [0];
      const rows = (active: number[], totals: number[], done: number[] = []) => [
        { title: "Array", cells: values, active },
        { title: "Running totals", cells: prefix, active: totals, done },
      ];
      step("const prefix", "Start with 0", "Before the first number, the total is 0.", rows([], [0]));
      values.forEach((value, i) => {
        prefix.push(prefix[i] + value);
        step("prefix.push", `${prefix[i]} + ${value} = ${prefix[i + 1]}`, `This is the sum of the first ${i + 1}.`, rows([i], [i, i + 1]), { i });
      });
      const sum = prefix[to + 1] - prefix[from];
      const span = values.map((_, i) => i).slice(from, to + 1);
      step("return prefix", `${prefix[to + 1]} - ${prefix[from]} = ${sum}`, `Take the total up to index ${to} and remove what comes before index ${from}.`, rows(span, [], [from, to + 1]), { from, to }, ask(`Which totals give the sum from index ${from} to ${to}?`, [prefix[to + 1], prefix[to]].flatMap((end) => [prefix[from], prefix[from + 1]].map((begin) => `${end} - ${begin}`)).slice(0, 3), `${prefix[to + 1]} - ${prefix[from]}`));
      return sum;
    },
  }),

  "subarray-sum-equals-k": lesson({
    input: { values: numbers("Array"), k: number("Sum to count", { min: -99 }) },
    run({ values, k }, step) {
      const seen = new Map<number, number>([[0, 1]]);
      let sum = 0;
      let count = 0;
      step("new Map([[0, 1]])", "Total 0, seen once", "Before any number, the total is 0. This catches parts that begin at the start.", [{ cells: values }, chips("Totals seen: total × times", seen, "×")], { k, sum, count });
      values.forEach((value, i) => {
        sum += value;
        const found = seen.get(sum - k) ?? 0;
        count += found;
        seen.set(sum, (seen.get(sum) ?? 0) + 1);
        step("count += seen.get", `Total ${sum}, look for ${sum - k}`, found ? `That total was seen ${found} time${found === 1 ? "" : "s"}, so ${found} more part${found === 1 ? "" : "s"} end${found === 1 ? "s" : ""} here.` : "It was never seen, so no part ending here fits.", [{ cells: values, [found ? "done" : "active"]: [i] }, chips("Totals seen: total × times", seen, "×")], { k, sum, count }, ask(`The total is now ${sum}. We look for ${sum} - ${k < 0 ? `(${k})` : k} = ${sum - k}. Was it seen before?`, ["Yes", "No"], found ? "Yes" : "No"));
      });
      step("return count", `${count} part${count === 1 ? "" : "s"}`, "Every possible end was checked once.", [{ cells: values }, chips("Totals seen: total × times", seen, "×")], { k, count });
      return count;
    },
  }),

  "product-except-self": lesson({
    input: { values: numbers("Array", { max: 6, min: 1 }) },
    run({ values }, step) {
      const result: number[] = new Array(values.length).fill(1);
      const rows = (i?: number, done: number[] = []) => [
        { title: "Array", cells: values, active: i === undefined ? [] : [i] },
        { title: "Result", cells: result, active: i === undefined ? [] : [i], done },
      ];
      step("const result", "Fill with 1", "Multiplying by 1 changes nothing.", rows());
      let before = 1;
      values.forEach((value, i) => {
        result[i] = before;
        step("result[i] = before", `Before ${value}: ${before}`, i === 0 ? "Nothing stands before the first number, so store 1." : "This is the product of everything on its left.", rows(i), { before }, i === 0 ? undefined : ask(`Store the product of everything before ${value}. What is it?`, [before, before * value, value], before));
        before *= value;
      });
      let after = 1;
      for (let i = values.length - 1; i >= 0; i--) {
        const old = result[i];
        result[i] *= after;
        step("result[i] *= after", `${old} × ${after} = ${result[i]}`, i === values.length - 1 ? "Nothing stands after the last number." : "Multiply by the product of everything on its right.", rows(i), { after });
        after *= values[i];
      }
      step("return result", "Done", "Each place holds the product of all the other numbers.", rows(undefined, values.map((_, i) => i)));
      return result;
    },
  }),
};

export const onePass = {
  "maximum-subarray": lesson({
    input: { values: numbers("Array", { max: 8 }) },
    run({ values }, step) {
      let current = values[0];
      let best = values[0];
      let start = 0;
      let bestAt = [0, 0];
      step("let best", `Start with ${current}`, "One number alone is the best so far.", [{ cells: values, active: [0], range: [0, 0] }], { current, best });
      for (let i = 1; i < values.length; i++) {
        const joined = current + values[i];
        const restart = values[i] > joined;
        const old = current;
        current = Math.max(values[i], joined);
        if (restart) start = i;
        const better = current > best;
        if (better) {
          best = current;
          bestAt = [start, i];
        }
        step("current = Math.max", restart ? `Start again at ${values[i]}` : `${old} + ${values[i]} = ${current}`, `${restart ? `${old} before it would only make it smaller.` : "Joining is at least as good as starting again."}${better ? " This is a new best." : ""}`, [{ cells: values, active: [i], range: [start, i] }], { current, best }, old === 0 ? undefined : ask(`The sum so far is ${old} and next is ${values[i]}. What is better?`, ["Join", "Start again"], restart ? "Start again" : "Join"));
      }
      step("return best", `The best sum is ${best}`, "The green part adds up to the most.", [{ cells: values, done: values.map((_, i) => i).slice(bestAt[0], bestAt[1] + 1) }], { best });
      return best;
    },
  }),

  "best-time-to-sell": lesson({
    input: { prices: numbers("Price on each day", { min: 0 }) },
    run({ prices }, step) {
      let lowest = prices[0];
      let lowAt = 0;
      let profit = 0;
      let bestAt: number[] = [];
      prices.forEach((price, i) => {
        const known = `The lowest was ${lowest} and the best profit ${profit}`;
        if (price < lowest) {
          lowest = price;
          lowAt = i;
          step("lowest = Math.min", `New lowest: ${price}`, "Buying today would be cheaper than on any day before.", [{ look: "bars" as const, cells: prices, active: [i], pointers: { buy: i } }], { lowest, profit }, ask(`Today costs ${price}. ${known}. What happens?`, ["New lowest", "Best profit", "Nothing"], "New lowest"));
          return;
        }
        const gain = price - lowest;
        const better = gain > profit;
        if (better) {
          profit = gain;
          bestAt = [lowAt, i];
        }
        step("profit = Math.max", `${price} - ${lowest} = ${gain}`, i === 0 ? "On the first day there is nothing to gain yet." : better ? "This is the best profit so far." : `Not better than ${profit}.`, [{ look: "bars" as const, cells: prices, active: [i], pointers: { buy: lowAt } }], { lowest, profit }, i === 0 ? undefined : ask(`Today costs ${price}. ${known}. What happens?`, ["New lowest", "Best profit", "Nothing"], better ? "Best profit" : "Nothing"));
      });
      step("return profit", `The best profit is ${profit}`, bestAt.length ? `Buy at ${prices[bestAt[0]]} and sell at ${prices[bestAt[1]]}.` : "Prices never rose after a cheaper day, so it is best not to buy.", [{ look: "bars" as const, cells: prices, done: bestAt }], { lowest, profit });
      return profit;
    },
  }),

  "majority-vote": lesson({
    input: { values: numbers("Array where one number fills more than half", { min: 0, max: 9 }) },
    check({ values }) {
      const wins = values.some((v) => values.filter((other) => other === v).length * 2 > values.length);
      return wins ? undefined : "One number must appear in more than half of the places.";
    },
    run({ values }, step) {
      let candidate = values[0];
      let votes = 0;
      values.forEach((value, i) => {
        const fresh = votes === 0;
        const before = candidate;
        const hadVotes = votes;
        if (fresh) candidate = value;
        const same = value === candidate;
        votes += same ? 1 : -1;
        step(fresh ? "votes === 0" : same ? "votes++" : "votes--", fresh ? `${value} is the candidate` : same ? `${value} again, ${votes} votes` : `${value} takes a vote, ${votes} left`, fresh ? "There were no votes left, so a new candidate starts with one." : same ? "The same number adds a vote." : votes === 0 ? "All votes are cancelled. The next number starts fresh." : "A different number cancels one vote.", [{ cells: values, active: [i] }], { candidate, votes }, fresh && value === before ? undefined : ask(`The leader ${before} has ${hadVotes} vote${hadVotes === 1 ? "" : "s"}, and a ${value} comes. What happens?`, ["One more", "One less", "New leader"], fresh ? "New leader" : same ? "One more" : "One less"));
      });
      step("return candidate", `${candidate} is the majority`, `It appears ${values.filter((v) => v === candidate).length} times out of ${values.length}.`, [{ cells: values, done: values.flatMap((v, i) => (v === candidate ? [i] : [])) }], { candidate, votes });
      return candidate;
    },
  }),
};
