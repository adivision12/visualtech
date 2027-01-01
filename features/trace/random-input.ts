import type { AnyField, Input, TraceLesson } from "./lesson.ts";

// A fixed sequence, so a failure can be repeated.
export function createRandom(seed: number) {
  return (min: number, max: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return min + (Math.floor(seed / 65536) % (max - min + 1));
  };
}

function randomValue(field: AnyField, random: ReturnType<typeof createRandom>) {
  const many = <T>(max: number, make: () => T) => Array.from({ length: random(1, max) }, make);
  const low = Math.max(field.min ?? -9, -9);
  const letters = (field.allowed ?? "abc").slice(0, 6);
  const letter = () => letters[random(0, letters.length - 1)];
  switch (field.kind) {
    case "numbers": {
      const values = many(field.max, () => random(low, 9));
      return field.sorted ? values.sort((a, b) => a - b) : values;
    }
    case "number":
      return random(low, Math.min(field.max, 30));
    case "text":
      return many(field.max, letter).join("");
    case "words":
      return many(field.max, () => many(3, letter).join(""));
    case "tree": {
      const values: (number | null)[] = [];
      for (let i = 0; i < field.max; i++) {
        const hasPlace = i === 0 || (values[(i - 1) >> 1] ?? null) !== null;
        values.push(hasPlace && (i === 0 || random(0, 3) > 0) ? random(low, 9) : null);
      }
      while (values.at(-1) === null) values.pop();
      return values;
    }
    case "edges": {
      const all = Array.from({ length: 6 }, (_, a) => Array.from({ length: 6 }, (_, b) => [a, b])).flat();
      const some = all.filter(([a, b]) => (random(0, 1) ? a < b : false) && random(0, 2) === 0).slice(0, field.max);
      const chosen = some.length ? some.map(([a, b]) => (random(0, 3) ? [a, b] : [b, a])) : [[0, 1]];
      return field.weighted ? chosen.map((edge) => [...edge, random(1, 9)]) : chosen;
    }
    case "pairs":
      return many(field.max, () => [random(0, 9), random(3, 14)]);
  }
}

// Inputs the lesson accepts. Lessons with strict rules can give fewer than asked for.
export function randomInputs(lesson: TraceLesson, count: number): Input[] {
  const random = createRandom(7);
  const inputs: Input[] = [];
  for (let tries = 0; tries < 3000 && inputs.length < count; tries++) {
    const input = Object.fromEntries(
      Object.entries(lesson.input).map(([name, field]) => [name, randomValue(field, random)]),
    );
    if (!lesson.check?.(input)) inputs.push(input);
  }
  return inputs;
}

const rotated = [4, 5, 6, 7, 0, 1, 2];

// Random inputs rarely reach some lines of these lessons, so the tests use these as well.
const handPicked: Record<string, Input[]> = {
  "search-rotated-array": [
    ...[...rotated, 3, 9].map((target) => ({ values: rotated, target })),
    ...[6, 7, 1, 2, 3, 0].map((target) => ({ values: [6, 7, 1, 2, 3], target })),
    { values: [3, 1], target: 1 },
    { values: [1, 2, 3, 4, 5], target: 5 },
  ],
  "reverse-polish-notation": [
    { tokens: ["9", "4", "-"] },
    { tokens: ["4", "9", "-", "2", "*"] },
    { tokens: ["8", "3", "2", "-", "-"] },
    { tokens: ["5", "1", "2", "+", "4", "*", "+", "3", "-"] },
  ],
  "jump-search": [1, 4, 9, 16, 25, 30, 0, 99].map((target) => ({ values: [1, 4, 9, 16, 25, 30], target })),
  "kmp-search": [
    { text: "aabaaabaaa", pattern: "aabaaa" },
    { text: "ababababca", pattern: "abababca" },
    { text: "aaaaab", pattern: "aaab" },
    { text: "abcabd", pattern: "abd" },
  ],
};

export function handPickedInputs(slug: string, { check }: TraceLesson): Input[] {
  const inputs = handPicked[slug] ?? [];
  for (const input of inputs) {
    const problem = check?.(input);
    if (problem) throw new Error(`${slug} does not allow ${JSON.stringify(input)}: ${problem}`);
  }
  return inputs;
}
