import { ask } from "../../../lib/questions.ts";
import type { Cell } from "../../stage/scene.ts";
import { lesson, number, numbers, pairs, text, words } from "../lesson.ts";
import { answerRow, answerTable, edgePlaces, startTable } from "../table.ts";

type Place = [number, number];

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const list = (items: (string | number)[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export const dynamicProgramming = {
  memoization: lesson({
    input: { n: number("Which Fibonacci number", { min: 2, max: 10 }) },
    run({ n }, step) {
      const memo: number[] = [0, 1];
      const waiting: number[] = [];
      let calls = 0;
      const show = (marks: object) => [
        answerRow("Saved answers", memo, n + 1, marks),
        { title: "Waiting calls", look: "stack" as const, cells: waiting.map(String), active: waiting.length ? [waiting.length - 1] : [] },
      ];
      step("function fib", "Two answers are known", "fib(0) is 0 and fib(1) is 1.", show({ active: [0, 1] }), { n, calls });
      const visit = (k: number): number => {
        calls++;
        if (memo[k] !== undefined) {
          step("if (memo[n]", `fib(${k}) is saved: ${memo[k]}`, "Read it from the row. There is nothing to work out.", show({ done: [k], focus: [k] }), { n: k, calls }, ask(`Now we need fib(${k}). What happens?`, ["Read it", "Work it out"], "Read it"));
          return memo[k];
        }
        waiting.push(k);
        step("const answer", `fib(${k}) is not saved`, `It has to wait for fib(${k - 1}) and fib(${k - 2}).`, show({ focus: [k] }), { n: k, calls }, ask(`Now we need fib(${k}). What happens?`, ["Read it", "Work it out"], "Work it out"));
        const [a, b] = [visit(k - 1), visit(k - 2)];
        memo[k] = a + b;
        waiting.pop();
        step("memo[n] = answer", `${a} + ${b} = ${a + b}`, `Save this as fib(${k}), so nobody has to work it out again.`, show({ active: [k], from: [k - 1, k - 2] }), { n: k, calls });
        return a + b;
      };
      const answer = visit(n);
      const without = Array.from({ length: n + 1 }).reduce<number[]>((counts, _, i) => [...counts, i < 2 ? 1 : 1 + counts[i - 1] + counts[i - 2]], [])[n];
      step("return answer", `fib(${n}) is ${answer}`, `That took ${calls} calls. Without saving it takes ${without}.`, show({ done: [n], focus: [n] }), { n, calls });
      return answer;
    },
  }),

  "climbing-stairs": lesson({
    input: { n: number("Number of stairs", { min: 1, max: 10 }) },
    run({ n }, step) {
      const ways = [1, 1];
      const show = (marks: object) => [answerRow("Ways to reach each stair", ways, n + 1, marks)];
      step("const ways", "Start with 1 and 1", "Standing on the floor counts as one way, and stair 1 needs a single move.", show({ active: [0, 1] }), { n });
      for (let i = 2; i <= n; i++) {
        ways[i] = ways[i - 1] + ways[i - 2];
        step("ways[i] = ", `${ways[i - 2]} + ${ways[i - 1]} = ${ways[i]}`, `Reach stair ${i} from stair ${i - 2} with a big move, or from stair ${i - 1} with a small one.`, show({ active: [i], from: [i - 2, i - 1] }), { n, i }, ask(`How many ways lead to stair ${i}?`, [ways[i], ways[i - 1] + 1, ways[i - 1] + i], ways[i]));
      }
      step("return ways[n]", ways[n] === 1 ? "There is 1 way" : `There are ${ways[n]} ways`, `The answer for stair ${n} is the last one in the row.`, show({ done: [n] }), { n });
      return ways[n];
    },
  }),

  "house-robber": lesson({
    input: { money: numbers("Money in each house", { min: 0 }) },
    check: ({ money }) => (money.some((amount) => amount > 99) ? "Use at most 99 for each house." : undefined),
    run({ money }, step) {
      const best: number[] = [];
      const show = (marks: object, houses: object) => [
        answerRow("Best total so far", best, money.length, { hideIndexes: true, ...marks }),
        { title: "Houses", cells: money, ...houses },
      ];
      money.forEach((amount, i) => {
        const skip = best[i - 1] ?? 0;
        const before = best[i - 2] ?? 0;
        const take = before + amount;
        best[i] = Math.max(skip, take);
        const takes = take > skip;
        const from = takes ? i - 2 : i - 1;
        step(
          "best[i] = ",
          i === 0 ? `Take the first ${amount}` : takes ? `${before} + ${amount} = ${take}, more than ${skip}` : `Keep ${skip}, not ${before} + ${amount}`,
          i === 0 ? "There is nothing to compare it with yet." : takes ? "Take this house and skip the one before it." : "Skip this house. The total from before is at least as good.",
          show({ active: [i], from: from >= 0 ? [from] : [] }, { active: [i], out: i > 0 && takes ? [i - 1] : [] }),
          { i, skip, take }, i === 0 || take === skip ? undefined : ask(`Without this house we have ${skip}. With it ${before} + ${amount}. What is better?`, ["Take it", "Skip it"], takes ? "Take it" : "Skip it"),
        );
      });
      const taken: number[] = [];
      for (let i = money.length - 1; i >= 0; i--) if (best[i] > (best[i - 1] ?? 0)) taken.unshift(i--);
      const total = best.at(-1)!;
      step("return best.at(-1)", `The most is ${total}`, taken.length ? `Take ${list(taken.map((i) => money[i]))}. No two of them are neighbours.` : "There is no money in any house.", show({ done: [money.length - 1] }, { done: taken }));
      return total;
    },
  }),

  "coin-change": lesson({
    input: { coins: numbers("Coins", { min: 1, max: 4 }), amount: number("Amount to pay", { min: 1, max: 12 }) },
    check({ coins }) {
      const twice = coins.find((coin, i) => coins.indexOf(coin) < i);
      return twice === undefined ? undefined : `${twice} is there twice. Write each coin once.`;
    },
    run({ coins, amount }, step) {
      const fewest = [0];
      const lastCoin: number[] = [];
      const show = (marks: object, coinMarks: object = {}) => [
        answerRow("Fewest coins per amount", fewest.map((count) => (count === Infinity ? "∞" : count)), amount + 1, marks),
        { title: "Coins", small: true, ids: coins.map((_, i) => i), cells: coins, focus: [], ...coinMarks },
      ];
      step("const fewest", "0 needs no coins", "All other answers build on this one.", show({ active: [0] }), { sum: 0 });
      for (let sum = 1; sum <= amount; sum++) {
        const usable = coins.filter((coin) => coin <= sum && fewest[sum - coin] !== Infinity);
        const out = coins.flatMap((coin, i) => (usable.includes(coin) ? [] : [i]));
        if (usable.length === 0) {
          fewest[sum] = Infinity;
          step("fewest[sum] = Infinity", `${sum} cannot be paid`, "No coin leads back to an amount that works, so write ∞.", show({ active: [sum] }, { out }), { sum });
          continue;
        }
        const coin = usable.reduce((best, next) => (fewest[sum - next] < fewest[sum - best] ? next : best));
        const counts = usable.map((next) => fewest[sum - next]);
        fewest[sum] = 1 + Math.min(...counts);
        lastCoin[sum] = coin;
        step(
          "fewest[sum] = Math.min",
          counts.length === 1 ? `1 + ${counts[0]} = ${fewest[sum]}` : `1 + min(${counts.join(", ")}) = ${fewest[sum]}`,
          sum === coin ? `One coin of ${coin} pays ${sum} exactly.` : `Use a ${coin} last. The other ${sum - coin} is already solved.`,
          show({ active: [sum], from: usable.map((next) => sum - next) }, { active: [coins.indexOf(coin)], out }),
          { sum, coin }, ask(`What is the fewest coins for ${sum}?`, [fewest[sum], fewest[sum - 1] === Infinity ? fewest[sum] + 1 : fewest[sum - 1] + 1, sum], fewest[sum]),
        );
      }
      const used: number[] = [];
      if (fewest[amount] !== Infinity) for (let rest = amount; rest > 0; rest -= lastCoin[rest]) used.push(lastCoin[rest]);
      step("return fewest[amount]", used.length ? `${amount} = ${used.join(" + ")}` : `${amount} cannot be paid`, used.length ? `${used.length === 1 ? "1 coin is" : `${used.length} coins are`} enough.` : "These coins never add up to it, so the answer is -1.", show(used.length ? { done: [amount] } : { focus: [amount] }, { done: used.length ? coins.flatMap((coin, i) => (used.includes(coin) ? [i] : [])) : [] }), { sum: amount });
      return used.length ? used.length : -1;
    },
  }),

  "longest-increasing-subsequence": lesson({
    input: { numbers: numbers("Numbers") },
    run({ numbers }, step) {
      const length: number[] = [];
      const cameFrom: (number | undefined)[] = [];
      const show = (marks: object, below: object) => [
        answerRow("Longest ending here", length, numbers.length, { hideIndexes: true, ...marks }),
        { title: "Numbers (faded ones are not smaller)", cells: numbers, ids: numbers.map((_, i) => i), ...below },
      ];
      numbers.forEach((value, i) => {
        const smaller = length.flatMap((_, j) => (numbers[j] < value ? [j] : []));
        const best = smaller.length ? smaller.reduce((a, b) => (length[b] > length[a] ? b : a)) : undefined;
        const out = numbers.flatMap((_, j) => (j < i && !smaller.includes(j) ? [j] : []));
        cameFrom[i] = best;
        length[i] = best === undefined ? 1 : length[best] + 1;
        step(
          best === undefined ? "length[i] = 1" : "length[i] = Math.max",
          best === undefined ? `${value} starts a line` : `${length[best]} + 1 = ${length[i]}`,
          best === undefined ? (i === 0 ? "There is nothing before it." : "No number before it is smaller.") : `Put ${value} after ${numbers[best]}, which ends the longest line among the smaller numbers.`,
          show({ active: [i], from: best === undefined ? [] : [best] }, { active: [i], out }),
          { i }, ask(`How long is the longest rising line that ends in ${value}?`, [length[i], (length[i - 1] ?? 0) + 1, 1], length[i]),
        );
      });
      const longest = Math.max(...length);
      const line: number[] = [];
      for (let at: number | undefined = length.indexOf(longest); at !== undefined; at = cameFrom[at]) line.unshift(at);
      step("return Math.max", `The longest line has ${longest}`, longest === 1 ? "No number has a smaller one before it." : `For example ${list(line.map((i) => numbers[i]))}.`, show({ done: line, focus: line.slice(-1) }, { done: line }));
      return longest;
    },
  }),

  "unique-paths": lesson({
    input: { rows: number("Rows", { min: 1, max: 5 }), columns: number("Columns", { min: 1, max: 6 }) },
    run({ rows, columns }, step) {
      const ways = startTable(rows, columns, () => 1);
      step("const ways", "One way along the edges", "Straight right or straight down. There is no other way to get there.", [answerTable(ways, { active: edgePlaces(rows, columns) })]);
      for (let r = 1; r < rows; r++) {
        for (let c = 1; c < columns; c++) {
          const [above, left] = [Number(ways[r - 1][c]), Number(ways[r][c - 1])];
          ways[r][c] = above + left;
          step("ways[r][c] = ", `${above} + ${left} = ${above + left}`, `${above} ${above === 1 ? "way comes" : "ways come"} from above and ${left} from the left.`, [answerTable(ways, { active: [[r, c]], from: [[r - 1, c], [r, c - 1]] })], { r, c }, ask(`The next square has ${above} above it and ${left} on its left. How many ways lead to it?`, [above + left, above * left, Math.max(above, left)], above + left));
        }
      }
      const answer = Number(ways[rows - 1][columns - 1]);
      step("return ways", answer === 1 ? "There is 1 way" : `There are ${answer} ways`, "The last square holds the answer.", [answerTable(ways, { done: [[rows - 1, columns - 1]] })]);
      return answer;
    },
  }),

  "minimum-path-sum": lesson({
    input: { grid: words("Cost of each square, row by row", { allowed: "123456789", max: 5 }) },
    check: ({ grid }) => (grid.some((row) => row.length !== grid[0].length) ? `Make every row as long as the first one, which has ${grid[0].length}.` : undefined),
    harness: { args: ({ grid }) => [grid.map((row) => [...row].map(Number))] },
    run({ grid }, step) {
      const totals = grid.map((row) => [...row].map(Number));
      const columns = totals[0].length;
      const open = totals.flatMap((row, r) => row.map((_, c): Place => [r, c])).slice(1);
      const cameFrom = new Map<string, Place>();
      step("if (r === 0 && c === 0)", `Start with ${totals[0][0]}`, "The first square only costs its own price.", [answerTable(totals, { focus: [[0, 0]], out: open })], { r: 0, c: 0 });
      while (open.length > 0) {
        const [r, c] = open.shift()!;
        const cost = totals[r][c];
        const sides: Place[] = [...(r > 0 ? [[r - 1, c] as Place] : []), ...(c > 0 ? [[r, c - 1] as Place] : [])];
        const costs = sides.map(([y, x]) => totals[y][x]);
        const best = sides[costs.indexOf(Math.min(...costs))];
        cameFrom.set(`${r} ${c}`, best);
        totals[r][c] = cost + Math.min(...costs);
        const side = best[0] < r ? "above" : "the left";
        step("grid[r][c] += ", `${costs.length === 1 ? costs[0] : `min(${costs.join(", ")})`} + ${cost} = ${totals[r][c]}`, costs.length === 1 ? `This square can only be entered from ${side}.` : costs[0] === costs[1] ? "Both sides cost the same, so either is fine." : `Coming from ${side} is cheaper.`, [answerTable(totals, { active: [[r, c]], from: [best], out: open })], { r, c }, costs.length === 1 || costs[0] === costs[1] ? undefined : ask("What is the cheaper way into the next square?", ["From above", "From left"], best[0] < r ? "From above" : "From left"));
      }
      const answer = totals.at(-1)!.at(-1)!;
      const path: Place[] = [];
      for (let at: Place | undefined = [totals.length - 1, columns - 1]; at; at = cameFrom.get(at.join(" "))) path.unshift(at);
      step("return grid", `The cheapest way costs ${answer}`, "Walk back from the end, always to the square the total came from.", [answerTable(totals, { done: path, focus: path.slice(-1) })]);
      return answer;
    },
  }),

  knapsack: lesson({
    input: { items: pairs("Items (2-3 means 2 kg, worth €3)", { max: 5 }), capacity: number("The bag holds, in kg", { min: 1, max: 8 }) },
    check({ items }) {
      if (items.some(([weight]) => weight === 0)) return "Every item needs a weight of 1 or more.";
      if (items.some(([, value]) => value >= 20)) return "Keep every value under €20.";
    },
    run({ items, capacity }, step) {
      const best = startTable(items.length + 1, capacity + 1, () => 0);
      const names = {
        rows: ["no items", ...items.map(([weight, value]) => `${weight}kg €${value}`)],
        columns: Array.from({ length: capacity + 1 }, (_, room) => String(room)),
      };
      const show = (marks: Parameters<typeof answerTable>[1]) => [answerTable(best, { title: "Best value for each bag size in kg", names, ...marks })];
      step("const best", "Without items: €0", "A bag of 0 kg is worth nothing either.", show({ active: edgePlaces(items.length + 1, capacity + 1) }), { capacity });
      items.forEach(([weight, value], i) => {
        for (let room = 1; room <= capacity; room++) {
          const r = i + 1;
          const skip = Number(best[i][room]);
          const variables = { weight, value, room };
          if (room < weight) {
            best[r][room] = skip;
            step("if (room < weight)", `${weight} kg is too heavy`, `The bag holds ${room} kg, so copy the value from above.`, show({ active: [[r, room]], from: [[i, room]] }), variables, ask(`The bag holds ${room} kg. The item is ${weight} kg, worth €${value}. What is best?`, ["Pack it", "Leave it", "Too heavy"], "Too heavy"));
            continue;
          }
          const rest = Number(best[i][room - weight]);
          const packs = value + rest > skip;
          best[r][room] = Math.max(skip, value + rest);
          step(
            "return Math.max",
            packs ? `${value} + ${rest} = ${value + rest}, more than ${skip}` : `Keep ${skip}, not ${value} + ${rest}`,
            packs ? `Pack it. ${room - weight} kg of room is left, and that is worth ${rest}.` : "Leave it out. The value from above is at least as good.",
            show({ active: [[r, room]], from: [packs ? [i, room - weight] : [i, room]] }),
            variables, value + rest === skip ? undefined : ask(`The bag holds ${room} kg. The item is ${weight} kg, worth €${value}. What is best?`, ["Pack it", "Leave it", "Too heavy"], packs ? "Pack it" : "Leave it"),
        );
        }
      });
      const answer = Number(best[items.length][capacity]);
      const path: Place[] = [[items.length, capacity]];
      const packed: string[] = [];
      let room = capacity;
      for (let i = items.length - 1; i >= 0; i--) {
        if (best[i + 1][room] !== best[i][room]) {
          room -= items[i][0];
          packed.unshift(`${items[i][0]} kg`);
        }
        path.push([i, room]);
      }
      step("return best", `The best bag is worth €${answer}`, packed.length ? `Pack ${packed.length === 1 ? "the item" : "the items"} of ${list(packed)}. The green squares show how we got here.` : "Nothing fits in this bag.", show({ done: path, focus: path.slice(0, 1) }), { capacity });
      return answer;
    },
  }),

  "longest-common-subsequence": lesson({
    input: { a: text("First word", { allowed: LETTERS, max: 6 }), b: text("Second word", { allowed: LETTERS, max: 6 }) },
    run({ a, b }, step) {
      const best = startTable(a.length + 1, b.length + 1, () => 0);
      const names = { rows: ["", ...a], columns: ["", ...b] };
      const common: string[] = [];
      const show = (marks: Parameters<typeof answerTable>[1]) => [
        answerTable(best, { names, ...marks }),
        { title: "Shared", small: true, cells: common, done: common.length ? [0] : [] },
      ];
      step("const best", "Start with zeros", "A word shares nothing with an empty word.", show({ active: edgePlaces(a.length + 1, b.length + 1) }));
      for (let r = 1; r <= a.length; r++) {
        for (let c = 1; c <= b.length; c++) {
          const [x, y] = [a[r - 1], b[c - 1]];
          const [above, left] = [Number(best[r - 1][c]), Number(best[r][c - 1])];
          const isSame = x === y;
          const before = Number(best[r - 1][c - 1]);
          best[r][c] = isSame ? before + 1 : Math.max(above, left);
          step(isSame ? "if (isSame)" : "else best[r][c]", isSame ? `${x} = ${y}, so ${before} + 1 = ${before + 1}` : `${x} ≠ ${y}, keep ${best[r][c]}`, isSame ? "One more shared letter than without these two." : above === left ? "Above and left are equal, so take either." : `The number ${above > left ? "above" : "on the left"} is bigger.`, show({ active: [[r, c]], from: [isSame ? [r - 1, c - 1] : above >= left ? [r - 1, c] : [r, c - 1]] }), { r, c }, ask(`The next square compares ${x} and ${y}. Which number goes there?`, isSame ? [before, before + 1] : [Math.max(0, Math.max(above, left) - 1), Math.max(above, left), Math.max(above, left) + 1], Number(best[r][c])));
        }
      }
      const path: Place[] = [];
      let [r, c] = [a.length, b.length];
      while (r > 0 && c > 0) {
        path.push([r, c]);
        if (a[r - 1] === b[c - 1]) {
          common.unshift(a[r - 1]);
          step("common = a[r - 1]", `Collect ${a[r - 1]}`, "The letters are the same here, so go diagonally back.", show({ done: path, focus: [[r, c]] }), { r, c });
          r--;
          c--;
        } else if (Number(best[r - 1][c]) >= Number(best[r][c - 1])) r--;
        else c--;
      }
      const answer = common.join("");
      step("return common", answer ? `They share ${answer}` : "They share no letters", answer ? `${answer.length} ${answer.length === 1 ? "letter" : "letters"}, just as the last square says.` : "The last square is 0.", show({ done: path, focus: [[a.length, b.length]] }));
      return answer;
    },
  }),

  "edit-distance": lesson({
    input: { from: text("Change this word", { allowed: LETTERS, max: 6 }), to: text("Into this word", { allowed: LETTERS, max: 6 }) },
    run({ from, to }, step) {
      const changes: Cell[][] = startTable(from.length + 1, to.length + 1, (r, c) => r + c);
      const at = (r: number, c: number) => Number(changes[r]?.[c] ?? 99);
      // The neighbour a square is worked out from: diagonal first, then above, then left.
      const sourceOf = (r: number, c: number): Place => {
        if (r > 0 && c > 0) {
          const least = Math.min(at(r - 1, c - 1), at(r - 1, c), at(r, c - 1));
          if (from[r - 1] === to[c - 1] || at(r - 1, c - 1) === least) return [r - 1, c - 1];
          return at(r - 1, c) === least ? [r - 1, c] : [r, c - 1];
        }
        return r > 0 ? [r - 1, c] : [r, c - 1];
      };
      const names = { rows: ["", ...from], columns: ["", ...to] };
      const show = (marks: Parameters<typeof answerTable>[1]) => [answerTable(changes, { names, ...marks })];
      step("const changes", "Fill the edges", "Turning a word into nothing removes every letter. Starting from nothing adds every letter.", show({ active: edgePlaces(from.length + 1, to.length + 1) }));
      const nameOf = ([r, c]: Place, [y, x]: Place) =>
        y < r && x < c ? (from[r - 1] === to[c - 1] ? undefined : `swap ${from[r - 1]} for ${to[c - 1]}`) : y < r ? `remove ${from[r - 1]}` : `add ${to[c - 1]}`;
      for (let r = 1; r <= from.length; r++) {
        for (let c = 1; c <= to.length; c++) {
          const [x, y] = [from[r - 1], to[c - 1]];
          const source = sourceOf(r, c);
          const isSame = x === y;
          const options = [at(r - 1, c - 1), at(r - 1, c), at(r, c - 1)];
          changes[r][c] = isSame ? options[0] : 1 + Math.min(...options);
          const change = nameOf([r, c], source);
          step(isSame ? "if (from[r - 1]" : "else changes", isSame ? `${x} = ${y}, copy ${options[0]}` : `1 + min(${options.join(", ")}) = ${changes[r][c]}`, isSame ? "The letters match, so no change is needed." : `The cheapest is to ${change}.`, show({ active: [[r, c]], from: [source] }), { r, c }, ask(`The next square compares ${x} and ${y}. Which number goes there?`, isSame ? [options[0], options[0] + 1] : [Math.min(...options), Math.min(...options) + 1, Math.min(...options) + 2], Number(changes[r][c])));
        }
      }
      const path: Place[] = [[from.length, to.length]];
      const todo: string[] = [];
      while (path[0][0] > 0 || path[0][1] > 0) {
        const source = sourceOf(...path[0]);
        const change = nameOf(path[0], source);
        if (change) todo.unshift(change);
        path.unshift(source);
      }
      const answer = at(from.length, to.length);
      const plan = list(todo);
      step("return changes", answer === 1 ? "1 change is enough" : answer ? `${answer} changes are enough` : "No changes needed", answer ? `${plan[0].toUpperCase()}${plan.slice(1)}. The green squares show the way.` : "The two words are the same.", show({ done: path, focus: path.slice(-1) }));
      return answer;
    },
  }),
};
