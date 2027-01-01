import type { Cell, Row } from "../stage/scene.ts";

type Marks = Omit<Partial<Row>, "cells" | "ids">;

// A row of answers that fills up from left to right. `size` keeps room for the
// answers that are still missing.
export function answerRow(title: string, answers: Cell[], size: number, marks: Marks = {}): Row {
  const cells = Array.from({ length: size }, (_, i) => answers[i] ?? "");
  return { title, cells, ids: cells.map((_, i) => i), from: [], ...marks };
}

type Place = [row: number, column: number];
type TableMarks = Pick<Row, "title" | "names"> & {
  active?: Place[];
  from?: Place[];
  done?: Place[];
  out?: Place[];
  focus?: Place[];
};

// The same for a table. An empty place is "".
export function answerTable(table: Cell[][], { title, names, ...marks }: TableMarks = {}): Row {
  const columns = table[0].length;
  const cells = table.flat();
  const indexes = (places?: Place[]) => places?.map(([r, c]) => r * columns + c);
  return {
    title,
    names,
    columns,
    cells,
    ids: cells.map((_, i) => i),
    active: indexes(marks.active),
    from: indexes(marks.from) ?? [],
    done: indexes(marks.done),
    out: indexes(marks.out),
    focus: indexes(marks.focus),
  };
}

// Every place in the first row and the first column.
export const edgePlaces = (rows: number, columns: number): Place[] => [
  ...Array.from({ length: columns }, (_, c): Place => [0, c]),
  ...Array.from({ length: rows - 1 }, (_, r): Place => [r + 1, 0]),
];

// A table with only those places filled in.
export const startTable = (rows: number, columns: number, value: (r: number, c: number) => number): Cell[][] =>
  Array.from({ length: rows }, (_, r) =>
    Array.from({ length: columns }, (_, c) => (r === 0 || c === 0 ? value(r, c) : "")),
  );
