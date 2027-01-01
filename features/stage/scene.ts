export type Cell = number | string;

// A line between two nodes. The label is a weight.
export type Edge = { from: number; to: number; label?: number; tone?: "active" | "done" };

// One line of blocks: an array, a word, a stack, a map or a small board.
export type Row = {
  title?: string;
  cells: Cell[];
  ids?: number[]; // which block is which, when the lesson already knows
  active?: number[]; // yellow
  done?: number[]; // green
  range?: [number, number]; // a frame around these, the others are faded
  pointers?: Record<string, number>; // named arrows under blocks
  raised?: number | null; // a block held above the others
  look?: "blocks" | "bars" | "stack" | "nodes" | "chips" | "pegs" | "graph"; // blocks when missing
  columns?: number; // draws a board with this many columns
  links?: (number | null)[]; // for nodes: where each one points
  water?: number[]; // for bars: how much water stands on each
  area?: [from: number, to: number, height: number]; // for bars: a marked rectangle
  hideIndexes?: boolean;
  small?: boolean; // a thin row, for lists beside the main drawing
  out?: number[]; // faded
  focus?: number[]; // what the bubble points at, when it is not the marked blocks
  // For rows and tables that fill up: the blocks the active one was worked out from.
  // They turn blue, and an arrow leads from each to the active block.
  from?: number[];
  names?: { rows: string[]; columns: string[] }; // written beside a board
  // For graphs and trees: where each node stands, in columns and levels.
  places?: [x: number, y: number][];
  edges?: Edge[];
  directed?: boolean;
  badges?: (string | null)[]; // a small label on each node
};

export type Scene = {
  rows: Row[];
  bubble: string; // the short text that points at the blocks it is about
};
