import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers } from "../lesson.ts";

const list = (title: string, items: number[][], extra = {}) => ({ title, cells: items.map((item) => (item.length ? item.join(" ") : "empty")), look: "chips" as const, ...extra });
const different = ({ values }: { values: number[] }) => (new Set(values).size < values.length ? "Use each number only once." : undefined);

export const backtracking = {
  subsets: lesson({
    input: { values: numbers("Different numbers", { max: 3 }) },
    check: different,
    tree: 1,
    run({ values }, step) {
      const result: number[][] = [];
      const chosen: number[] = [];
      const rows = (i: number, saved = false) => [
        { title: "Numbers", hideIndexes: true,  cells: values, active: i < values.length ? [i] : [] },
        { title: "Chosen now", hideIndexes: true,  cells: chosen },
        list("Saved", result, { done: saved ? [result.length - 1] : [] }),
      ];
      const explore = (i: number) => {
        if (i === values.length) {
          result.push([...chosen]);
          step("result.push", `Save ${chosen.length ? chosen.join(", ") : "the empty one"}`, "Every number has been decided.", rows(i, true), { i });
          return;
        }
        chosen.push(values[i]);
        step("chosen.push", `Take ${values[i]}`, "Explore everything that includes it.", rows(i), { i });
        explore(i + 1);
        chosen.pop();
        step("chosen.pop", `Leave ${values[i]} out`, "Undo the choice and explore again without it.", rows(i), { i });
        explore(i + 1);
      };
      explore(0);
      return result;
    },
  }),

  permutations: lesson({
    input: { values: numbers("Different numbers", { max: 3 }) },
    check: different,
    tree: 1,
    run({ values }, step) {
      const result: number[][] = [];
      const chosen: number[] = [];
      const rows = (saved = false) => [
        { title: "Numbers", hideIndexes: true,  cells: values, active: values.flatMap((v, i) => (chosen.includes(v) ? [i] : [])) },
        { title: "Order so far", hideIndexes: true,  cells: chosen },
        list("Saved", result, { done: saved ? [result.length - 1] : [] }),
      ];
      const explore = () => {
        if (chosen.length === values.length) {
          result.push([...chosen]);
          step("result.push", `Save ${chosen.join(", ")}`, "All places are full.", rows(true));
          return;
        }
        for (const value of values) {
          if (chosen.includes(value)) continue;
          chosen.push(value);
          step("chosen.push", `Place ${value}`, `It goes to place ${chosen.length}. ${chosen.length < values.length ? "Fill the next one." : "That was the last place."}`, rows());
          explore();
          chosen.pop();
        }
      };
      explore();
      return result;
    },
  }),

  "n-queens": lesson({
    input: { size: number("Board size", { min: 1, max: 5 }) },
    run({ size }, step) {
      const columns: number[] = [];
      const board = (active: number[] = [], done: number[] = []) => {
        const cells = Array.from({ length: size * size }, (_, i) => (columns[Math.floor(i / size)] === i % size ? "♛" : ""));
        const queens = columns.map((c, r) => r * size + c);
        return [{ cells, columns: size, active, done: [...queens, ...done] }];
      };
      const safe = (row: number, column: number) => columns.every((c, r) => c !== column && Math.abs(c - column) !== row - r);
      const solve = (row: number): boolean => {
        if (row === size) return true;
        for (let column = 0; column < size; column++) {
          if (!safe(row, column)) continue;
          const first = Array.from({ length: size }, (_, c) => c).find((c) => safe(row, c)) === column;
          columns.push(column);
          step("columns.push", `Queen at row ${row}, column ${column}`, "No other queen attacks this place.", board([row * size + column]), { row, column }, row > 0 && first ? ask(`Which is the first safe column in row ${row}?`, [column, column - 1, column === size - 1 ? 0 : column + 1].filter((c) => c >= 0), column) : undefined);
          if (solve(row + 1)) return true;
          columns.pop();
          step("columns.pop", `Take it back from row ${row}`, "The rows below had no way to finish, so try the next column.", board([row * size + column]), { row, column });
        }
        step("return false", `Row ${row} is stuck`, "Every place that is left to try is attacked or already failed.", board(Array.from({ length: size }, (_, c) => row * size + c)), { row });
        return false;
      };
      const solved = solve(0);
      step("return solve(0)", solved ? "Solved" : "No solution", solved ? "No two queens attack each other." : `A ${size} by ${size} board cannot hold ${size} queens.`, board([], columns.map((c, r) => r * size + c)));
      return columns;
    },
  }),

  "combination-sum": lesson({
    input: { values: numbers("Different sorted numbers", { sorted: true, min: 2, max: 4 }), target: number("Sum to reach", { min: 1, max: 10 }) },
    check: different,
    tree: 1,
    run({ values, target }, step) {
      const result: number[][] = [];
      const chosen: number[] = [];
      const rows = (i: number | null, saved = false) => [
        { title: "Numbers", hideIndexes: true,  cells: values, active: i === null ? [] : [i] },
        { title: "Chosen now", hideIndexes: true,  cells: chosen },
        list("Saved", result, { done: saved ? [result.length - 1] : [] }),
      ];
      const explore = (start: number, left: number) => {
        if (left === 0) {
          result.push([...chosen]);
          step("result.push", `Save ${chosen.join(" + ")}`, `They add up to ${target}.`, rows(null, true), { left });
          return;
        }
        for (let i = start; i < values.length; i++) {
          if (values[i] > left) {
            step("values[i] > left", `${values[i]} is too big`, `Only ${left} is left, so go back.`, rows(i), { left }, ask(`${left} is left to reach. Next we try ${values[i]}. What happens?`, ["Take it", "Too big"], "Too big"));
            break;
          }
          chosen.push(values[i]);
          step("chosen.push", `Take ${values[i]}`, `${left - values[i]} is left to reach.`, rows(i), { left: left - values[i] }, ask(`${left} is left to reach. Next we try ${values[i]}. What happens?`, ["Take it", "Too big"], "Take it"));
          explore(i, left - values[i]);
          chosen.pop();
        }
      };
      explore(0, target);
      step("return result", `${result.length} way${result.length === 1 ? "" : "s"}`, "Every useful choice was tried.", rows(null));
      return result;
    },
  }),
};
