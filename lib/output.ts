export type OutputLine = { text: string; note: string; isError?: boolean };

// What a program prints or returns, shown under its code. The note says why.
export type Output = {
  input?: [label: string, value: string][];
  lines: OutputLine[];
};

// A tree is written as [value, left, right], which is hard to read, so it is shown level by level.
type Tree = [value: number, left: Tree | null, right: Tree | null];

const isTree = (value: unknown[]): value is Tree =>
  value.length === 3 && typeof value[0] === "number" && value.slice(1).every((side) => side === null || Array.isArray(side));

function levels(tree: Tree) {
  const found: (number | null)[] = [];
  const waiting: (Tree | null)[] = [tree];
  while (waiting.length > 0) {
    const next = waiting.shift()!;
    found.push(next && next[0]);
    if (next) waiting.push(next[1], next[2]);
  }
  while (found.at(-1) === null) found.pop();
  return found;
}

export function formatValue(value: unknown): string {
  if (Array.isArray(value)) return `[${(isTree(value) ? levels(value) : value).map(formatValue).join(", ")}]`;
  return typeof value === "string" ? `"${value}"` : String(value);
}

// An object with several answers gets one line for each.
export function answerLines(answer: unknown, note: string): OutputLine[] {
  if (typeof answer !== "object" || answer === null || Array.isArray(answer)) return [{ text: formatValue(answer), note }];
  return Object.entries(answer).map(([name, value], i) => ({ text: `${name}: ${formatValue(value)}`, note: i === 0 ? note : "" }));
}
