import type { Cell, Row, Scene } from "./scene.ts";

// One block on one step. The id stays with a value while it moves, so the page
// can slide the block instead of swapping its text.
export type Block = {
  id: string;
  from?: { row: number; index: number }; // the block it was copied from
};

type Place = { row: number; index: number; id: string; cell: Cell };

const isEmpty = (cell: Cell) => cell === "";

// A block can come from an equal value. An entry of a map comes from its key, so
// "3 → 0" comes from 3.
const mentions = (text: Cell, value: Cell) =>
  text === value || ["→", ":", "×"].some((sign) => String(text).startsWith(`${value}${sign === ":" ? "" : " "}${sign}`));

const highlighted = ({ active = [], done = [] }: Row) => [...active, ...done];

function findSource(rows: Row[], row: number, cell: Cell) {
  for (let r = 0; r < rows.length; r++) {
    if (r === row) continue;
    const index = highlighted(rows[r]).find(
      (i) => rows[r].cells[i] !== undefined && !isEmpty(rows[r].cells[i]) && mentions(cell, rows[r].cells[i]),
    );
    if (index !== undefined) return { row: r, index };
  }
}

// Works out which block is which on every step, by comparing each step with the
// one before: first blocks that stayed, then blocks that moved, then new ones.
export function trackBlocks(scenes: Scene[]): Block[][][] {
  let count = 0;
  let before: Place[] = [];

  return scenes.map(({ rows }) => {
    const free = new Set(before);
    const ids = rows.map((row, r) => row.cells.map((_, i) => row.ids && `${r}:${row.ids[i]}`));
    const sources = new Map<string, Block["from"]>();

    const claim = (r: number, i: number, place?: Place) => {
      if (!place) return;
      free.delete(place);
      ids[r][i] = place.id;
    };
    const eachUnknown = (visit: (r: number, i: number, cell: Cell) => void) =>
      rows.forEach((row, r) =>
        row.cells.forEach((cell, i) => {
          if (!ids[r][i]) visit(r, i, cell);
        }),
      );
    const nearest = (i: number, places: Place[]) =>
      places.toSorted((a, b) => Math.abs(a.index - i) - Math.abs(b.index - i))[0];

    // Same place, same value.
    eachUnknown((r, i, cell) =>
      claim(r, i, [...free].find((p) => p.row === r && p.index === i && p.cell === cell)),
    );
    // Same value, somewhere else in the same row.
    eachUnknown((r, i, cell) => {
      if (isEmpty(cell)) return;
      claim(r, i, nearest(i, [...free].filter((p) => p.row === r && p.cell === cell)));
    });
    // Gone from one row and new in another, like a disc that changes pegs.
    eachUnknown((r, i, cell) => {
      if (isEmpty(cell)) return;
      const left = [...free].filter(
        (p) => p.row !== r && p.cell === cell && rows[p.row] && rows[p.row].look === rows[r].look && rows[p.row].cells.length <= p.index,
      );
      claim(r, i, left[0]);
    });
    // Same place, new value: the block stays and its text changes.
    eachUnknown((r, i, cell) => {
      // On a stack, a new value is a new block: the old one was taken off.
      const place =
        rows[r].look === "stack" ? undefined : [...free].find((p) => p.row === r && p.index === i);
      const source = before.length > 0 && !isEmpty(cell) && !rows[r].from ? findSource(rows, r, cell) : undefined;
      claim(r, i, place);
      if (!place) ids[r][i] = `new:${count++}`;
      if (source && (!place || isEmpty(place.cell))) sources.set(ids[r][i]!, source);
    });

    // A node that was not there before can also be a copy.
    const known = new Set(before.map(({ id }) => id));
    rows.forEach((row, r) =>
      row.cells.forEach((cell, i) => {
        if (!row.ids || row.from || before.length === 0 || known.has(ids[r][i]!)) return;
        const source = findSource(rows, r, cell);
        if (source) sources.set(ids[r][i]!, source);
      }),
    );

    before = rows.flatMap((row, r) =>
      row.cells.map((cell, i) => ({ row: r, index: i, id: ids[r][i]!, cell })),
    );
    return ids.map((row) => row.map((id) => ({ id: id!, from: sources.get(id!) })));
  });
}
