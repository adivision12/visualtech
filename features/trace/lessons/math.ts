import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers } from "../lesson.ts";

const bits = (value: number, width: number) => [...value.toString(2).padStart(width, "0")];

export const math = {
  gcd: lesson({
    input: { a: number("First number", { min: 1 }), b: number("Second number", { min: 1 }) },
    run({ a, b }, step) {
      step("function gcd", `Start with ${a} and ${b}`, "Keep dividing until nothing is left over.", [{ hideIndexes: true, cells: [a, b], pointers: { a: 0, b: 1 } }], { a, b });
      while (b !== 0) {
        const rest = a % b;
        step("const rest", `${a} ÷ ${b} leaves ${rest}`, `${b} fits ${Math.floor(a / b)} time${Math.floor(a / b) === 1 ? "" : "s"} into ${a}.`, [{ hideIndexes: true, cells: [a, b], active: [0, 1], pointers: { a: 0, b: 1 } }], { a, b, rest }, ask(`Divide ${a} by ${b}. How much is left over?`, [rest, rest + 1, Math.floor(a / b)], rest));
        a = b;
        b = rest;
        step("b = rest", `Now ${a} and ${b}`, b === 0 ? "Nothing is left over, so we can stop." : "The same question, with smaller numbers.", [{ hideIndexes: true, cells: [a, b], pointers: { a: 0, b: 1 } }], { a, b, rest });
      }
      step("return a", `The answer is ${a}`, `${a} divides both numbers, and nothing bigger does.`, [{ hideIndexes: true, cells: [a, b], done: [0], pointers: { a: 0, b: 1 } }], { a, b });
      return a;
    },
  }),

  "prime-sieve": lesson({
    input: { limit: number("Find primes up to", { min: 2, max: 40 }) },
    run({ limit }, step) {
      const cells = Array.from({ length: limit - 1 }, (_, i) => i + 2);
      const crossed = new Set<number>();
      const primes: number[] = [];
      const show = (active: number[]) => [
        { cells: cells.map((n) => (crossed.has(n) ? "×" : n)), columns: 10, active: active.map((n) => n - 2), done: primes.map((n) => n - 2) },
      ];
      step("const isPrime", "All could be prime", `Write down every number from 2 to ${limit}.`, show([]));
      let rest: number[] = [];
      for (let n = 2; n <= limit; n++) {
        if (crossed.has(n)) continue;
        primes.push(n);
        const now: number[] = [];
        for (let m = n * n; m <= limit; m += n) {
          crossed.add(m);
          now.push(m);
        }
        if (now.length) step("isPrime[m] = false", `${n} is prime`, `Cross out its multiples from ${n * n} onwards.`, show(now), { n }, n === 2 ? undefined : ask("What is the next prime?", [n - 1, n, n + 1], n));
        else rest = [...rest, n];
      }
      if (rest.length) step("primes.push(n)", "The rest are prime", `The square of ${rest[0]} is past ${limit}, so nothing more can be crossed out.`, show([]), { n: rest.at(-1)! });
      step("return primes", `${primes.length} primes`, primes.join(", "), show([]));
      return primes;
    },
  }),

  "fast-power": lesson({
    input: { base: number("Base", { min: 0, max: 9 }), exponent: number("Exponent", { min: 0, max: 12 }) },
    run({ base, exponent }, step) {
      let result = 1;
      const show = (active: number[] = []) => [{ hideIndexes: true, cells: [result, base, exponent], active, pointers: { result: 0, base: 1, exponent: 2 } }];
      step("let result", "Result starts at 1", "Multiplying by 1 changes nothing.", show(), { result, base, exponent });
      while (exponent > 0) {
        const isOdd = exponent % 2 === 1;
        if (isOdd) {
          result *= base;
          step("result *= base", `Result is ${result}`, `The exponent ${exponent} is odd, so use one base now.`, show([0]), { result, base, exponent }, ask(`The exponent is ${exponent}. What comes first?`, ["Use one base", "Square base"], "Use one base"));
        }
        const half = exponent;
        base *= base;
        exponent = Math.floor(exponent / 2);
        step("exponent = Math.floor", `Square the base: ${base}`, `Half as many are needed now, so the exponent becomes ${exponent}.`, show([1, 2]), { result, base, exponent }, isOdd ? undefined : ask(`The exponent is ${half}. What comes first?`, ["Use one base", "Square base"], "Square base"));
      }
      step("return result", `The answer is ${result}`, "The exponent reached 0, so nothing is left to multiply.", [{ ...show()[0], done: [0] }], { result, base, exponent });
      return result;
    },
  }),

  "count-bits": lesson({
    input: { n: number("Number", { min: 0, max: 255 }) },
    run({ n }, step) {
      const width = Math.max(4, n.toString(2).length);
      let count = 0;
      step("let count", `${n} in bits`, "Each box is one bit.", [{ title: "n", hideIndexes: true,  cells: bits(n, width) }, { title: "n - 1", hideIndexes: true,  cells: Array(width).fill("") }], { n, count });
      while (n !== 0) {
        const last = width - 1 - Math.log2(n & -n);
        const before = n;
        const minusOne = n - 1;
        step("n = n & (n - 1)", "Find the last 1", "n - 1 flips that 1 and every bit after it.", [{ title: "n", hideIndexes: true,  cells: bits(before, width), active: [last] }, { title: "n - 1", hideIndexes: true,  cells: bits(minusOne, width), active: [last] }], { n, count });
        n &= n - 1;
        count++;
        step("count++", `${count} so far`, "Only bits that are 1 in both numbers stay, so that last 1 is gone.", [{ title: "n", hideIndexes: true,  cells: bits(n, width), active: [last] }, { title: "n - 1", hideIndexes: true,  cells: Array(width).fill("") }], { n, count });
      }
      step("return count", `${count} bit${count === 1 ? " is" : "s are"} 1`, "n is 0, so there are no 1s left.", [{ title: "n", hideIndexes: true,  cells: bits(n, width) }, { title: "n - 1", hideIndexes: true,  cells: Array(width).fill("") }], { n, count });
      return count;
    },
  }),

  "single-number": lesson({
    input: { values: numbers("Array where one number has no pair", { min: 0, max: 9 }) },
    check({ values }) {
      const odd = new Set<number>();
      for (const value of values) if (!odd.delete(value)) odd.add(value);
      const tooMany = values.some((v) => values.filter((other) => other === v).length > 2);
      if (odd.size !== 1 || tooMany) return "Use pairs plus exactly one number without a pair, such as 4, 1, 2, 1, 2.";
    },
    run({ values }, step) {
      let result = 0;
      const width = Math.max(4, ...values.map((v) => v.toString(2).length));
      const rows = (value: number | null, i?: number) => [
        { cells: values, active: i === undefined ? [] : [i] },
        { title: "Number in bits", hideIndexes: true, cells: value === null ? Array(width).fill("") : bits(value, width) },
        { title: "Result in bits", hideIndexes: true, cells: bits(result, width) },
      ];
      step("let result", "Result starts at 0", "XOR with 0 changes nothing.", rows(null), { result });
      values.forEach((value, i) => {
        const before = result;
        result ^= value;
        step("result ^ value", `${before} ^ ${value} = ${result}`, "Bits that differ become 1. Bits that match become 0.", rows(value, i), { value, result }, ask(`What is ${before} ^ ${value}? Bits that differ become 1.`, [result, before + value, Math.abs(before - value)], result));
      });
      step("return result", `${result} has no pair`, "Every other number cancelled itself out.", rows(null), { result });
      return result;
    },
  }),
};
