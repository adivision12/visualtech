import { describeNumberProblem, MIN_NUMBER, parseNumberList } from "../../lib/parse-numbers.ts";
import type { AnyField, Rules, TreeValues } from "./lesson.ts";

const LAST_NODE = 7;

type Parsed = { value: AnyField["value"]; error?: string };

export function formatField({ kind, value }: Pick<AnyField, "kind" | "value">): string {
  if (kind === "pairs") return (value as number[][]).map((pair) => pair.join("-")).join(", ");
  if (kind === "tree") return (value as TreeValues).map((item) => item ?? "-").join(", ");
  if (kind === "edges") return (value as number[][]).map((edge) => edge.join("-")).join(", ");
  if (kind === "words") return (value as string[]).join(" ");
  return Array.isArray(value) ? value.join(", ") : String(value);
}

export function helpFor({ kind, max, sorted, weighted }: Rules): string | undefined {
  if (kind === "numbers") {
    return `Up to ${max} whole numbers${sorted ? ", smallest first" : ""}.`;
  }
  if (kind === "text") return `Up to ${max} characters.`;
  if (kind === "words" && max > 1) return `Up to ${max}, separated by spaces.`;
  if (kind === "tree") return `Level by level, up to ${max}. Use - for a missing child.`;
  if (kind === "edges") {
    return weighted
      ? `Up to ${max}. 0-1-4 joins nodes 0 and 1 with weight 4. Nodes go from 0 to ${LAST_NODE}.`
      : `Up to ${max}, written like 0-1. Nodes go from 0 to ${LAST_NODE}.`;
  }
  if (kind === "pairs") return `Up to ${max}, written like 1-3, 5-8.`;
}

function checkRange(value: number, { min = MIN_NUMBER, max }: Rules, limitMax: boolean) {
  if (value < min) return `${value} is too small. Use ${min} or more.`;
  if (limitMax && value > max) return `${value} is too big. Use ${max} or less.`;
}

function checkCharacters(value: string, { allowed }: Rules) {
  const bad = allowed && [...value].find((character) => !allowed.includes(character));
  if (!bad) return;
  return allowed.startsWith("abc")
    ? `"${bad}" is not a small letter. Use a to z.`
    : `"${bad}" is not allowed here. Use only ${allowed.split("").join(" ")}`;
}

export function parseField(field: Rules, text: string): Parsed {
  const trimmed = text.trim();
  switch (field.kind) {
    case "numbers": {
      const { values, error } = parseNumberList(text, field.max);
      const outside = values.map((v) => checkRange(v, field, false)).find(Boolean);
      const unordered = field.sorted && values.some((v, i) => i > 0 && v < values[i - 1]);
      return {
        value: values,
        error: error ?? outside ?? (unordered ? "Write the numbers in order, smallest first." : undefined),
      };
    }
    case "number": {
      if (trimmed === "") return { value: 0, error: "Enter a number." };
      const value = Number(trimmed);
      return { value, error: describeNumberProblem(trimmed) ?? checkRange(value, field, true) };
    }
    case "text": {
      if (trimmed === "") return { value: "", error: "Enter some text." };
      if (trimmed.length > field.max) {
        return { value: trimmed, error: `Use ${field.max} characters or fewer. You have ${trimmed.length}.` };
      }
      return { value: trimmed, error: checkCharacters(trimmed, field) };
    }
    case "words": {
      const value = trimmed.split(/[\s,]+/).filter(Boolean);
      if (!value.length) return { value, error: "Enter at least one." };
      if (value.length > field.max) {
        return { value, error: `Use ${field.max} or fewer. You have ${value.length}.` };
      }
      if (value.some((word) => word.length > 8)) return { value, error: "Use 8 characters or fewer for each one." };
      return { value, error: checkCharacters(value.join(""), field) };
    }
    case "tree": {
      const parts = trimmed.split(/[\s,]+/).filter(Boolean);
      while (parts.at(-1) === "-") parts.pop();
      const value = parts.map((part) => (part === "-" ? null : Number(part)));
      const wrong = parts.find((part) => part !== "-" && describeNumberProblem(part));
      const orphan = value.findIndex((item, i) => item !== null && i > 0 && value[(i - 1) >> 1] === null);
      if (!parts.length || value[0] === null) return { value, error: "Start with the number at the top of the tree." };
      if (wrong) return { value, error: describeNumberProblem(wrong) };
      if (parts.length > field.max) return { value, error: `Use ${field.max} or fewer. You have ${parts.length}.` };
      if (orphan > 0) return { value, error: `${value[orphan]} has no parent, because its place above is empty.` };
      return { value };
    }
    case "edges": {
      const parts = trimmed.split(/[\s,]+/).filter(Boolean);
      const example = field.weighted ? "0-1-4" : "0-1";
      const shape = field.weighted ? /^\d-\d-\d{1,2}$/ : /^\d-\d$/;
      const bad = parts.find((part) => !shape.test(part));
      const value = parts.map((part) => part.split("-").map(Number));
      const nameOf = ([a, b]: number[]) => [a, b].toSorted((x, y) => x - y).join("-");
      const far = value.flatMap(([a, b]) => [a, b]).find((node) => node > LAST_NODE);
      const loop = value.find(([a, b]) => a === b);
      const twice = value.find((edge, i) => value.slice(0, i).some((other) => nameOf(other) === nameOf(edge)));
      if (!parts.length) return { value, error: `Enter at least one, for example ${example}.` };
      if (bad) return { value, error: `"${bad}" is not a connection. Write it like ${example}.` };
      if (parts.length > field.max) return { value, error: `Use ${field.max} or fewer. You have ${parts.length}.` };
      if (far !== undefined) return { value, error: `Use nodes 0 to ${LAST_NODE}. ${far} is too big.` };
      if (loop) return { value, error: `${loop[0]} cannot be connected to itself.` };
      if (twice) return { value, error: `${twice[0]} and ${twice[1]} are connected twice.` };
      if (value.some(([, , weight]) => weight === 0)) return { value, error: "Use weights of 1 or more." };
      return { value };
    }
    case "pairs": {
      const parts = trimmed.split(/[\s,]+/).filter(Boolean);
      const bad = parts.find((part) => !/^\d{1,3}-\d{1,3}$/.test(part));
      const value = parts.map((part) => part.split("-").map(Number));
      if (!parts.length) return { value, error: "Enter at least one, for example 1-3." };
      if (bad) return { value, error: `"${bad}" is not a pair. Write it like 1-3.` };
      if (parts.length > field.max) {
        return { value, error: `Use ${field.max} or fewer. You have ${parts.length}.` };
      }
      return { value };
    }
  }
}
