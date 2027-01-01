export const languages = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  {
    id: "java",
    label: "Java",
    note: "To run this, add import java.util.*; at the top. Methods go inside a class.",
  },
  {
    id: "cpp",
    label: "C++",
    note: "To run this, include the headers it needs and add using namespace std; at the top.",
  },
] as const;

export type Language = (typeof languages)[number]["id"];

export type Program = {
  lines: string[];
  // JavaScript line to the first and last line that do the same here.
  marks: Record<number, [first: number, last: number]>;
  // Variables that are called something else here, such as `sum` in Python.
  names: Record<string, string>;
};

export type Programs = Record<Exclude<Language, "javascript">, Program>;

const marksAtEnd = /\s*(?:#|\/\/)((?: @\d+)+)$/;
const namesLine = /^# names:((?: \w+=\w+)+)$/;

// Reads a file of content/code. Its README explains the marks.
export function parseProgram(source: string, file: string): Program {
  const lines = source.trimEnd().split("\n");
  const pairs = namesLine.exec(lines[0])?.[1].trim().split(" ") ?? [];
  if (pairs.length > 0) lines.shift();

  const marks: Program["marks"] = {};
  const shown = lines.map((line, index) => {
    const found = marksAtEnd.exec(line);
    for (const [mark] of found?.[1].matchAll(/\d+/g) ?? []) {
      const at = index + 1;
      const [first, last] = marks[Number(mark)] ?? [at, at - 1];
      if (last !== at - 1) throw new Error(`${file}: the lines marked @${mark} must follow each other.`);
      marks[Number(mark)] = [first, at];
    }
    return found ? line.slice(0, found.index) : line;
  });
  return { lines: shown, marks, names: Object.fromEntries(pairs.map((pair) => pair.split("="))) };
}

// For lessons that show one method at a time. Blank lines separate the methods.
export type Section = {
  index: number;
  firstLine: number; // where the method starts in the whole JavaScript program
};

export function sectionOf({ lines, marks, names }: Program, { index: section, firstLine }: Section): Program {
  const starts = [0, ...lines.flatMap((line, i) => (line.trim() === "" ? [i + 1] : []))];
  const start = starts[section];
  const end = (starts[section + 1] ?? lines.length + 1) - 1;
  const inside = Object.entries(marks).filter(([, [first]]) => first > start && first <= end);
  return {
    lines: lines.slice(start, end),
    marks: Object.fromEntries(inside.map(([mark, [first, last]]) => [Number(mark) - firstLine + 1, [first - start, last - start]])),
    names,
  };
}

// Python writes leftMax as left_max.
export const nameIn = (language: Language, { names }: Pick<Program, "names">, name: string) =>
  names[name] ?? (language === "python" ? name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`) : name);
