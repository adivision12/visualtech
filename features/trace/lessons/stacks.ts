import { ask } from "../../../lib/questions.ts";
import { lesson, numbers, text, words } from "../lesson.ts";

const topRight = "Stack (top on the right)";

export const stacks = {
  "valid-parentheses": lesson({
    input: { text: text("Brackets", { allowed: "()[]{}", max: 8 }) },
    run({ text }, step) {
      const partner: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      const cells = [...text];
      const stack: string[] = [];
      const rows = (i: number | null, top = false) => [
        { title: "Text", cells, active: i === null ? [] : [i] },
        { title: topRight, look: "stack" as const,  cells: stack, active: top ? [stack.length - 1] : [] },
      ];
      for (const [i, bracket] of cells.entries()) {
        if (!partner[bracket]) {
          stack.push(bracket);
          step("stack.push(bracket)", `Open ${bracket}`, "Remember it. It has to be closed before the ones below it.", rows(i, true), {}, ask(`Next is ${bracket} . What happens?`, ["Push it", "Pop its pair", "Not valid"], "Push it"));
          continue;
        }
        const top = stack.pop();
        if (top !== partner[bracket]) {
          step("return false", top ? `${top} and ${bracket} do not match` : `Nothing to close with ${bracket}`, "The text is not valid.", rows(i), {}, ask(`Next is ${bracket} . What happens?`, ["Push it", "Pop its pair", "Not valid"], "Not valid"));
          return false;
        }
        step("stack.pop()", `${top} ${bracket} match`, "The last open bracket is closed, so it leaves the stack.", rows(i), {}, ask(`Next is ${bracket} . What happens?`, ["Push it", "Pop its pair", "Not valid"], "Pop its pair"));
      }
      const valid = stack.length === 0;
      step("return stack.length", valid ? "Valid" : "Not valid", valid ? "Every bracket found its partner." : `${stack.length} opening bracket${stack.length === 1 ? " was" : "s were"} never closed.`, rows(null));
      return valid;
    },
  }),

  "next-greater-element": lesson({
    input: { values: numbers("Array", { max: 7, min: 0 }) },
    run({ values }, step) {
      const result: number[] = new Array(values.length).fill(-1);
      const waiting: number[] = [];
      const rows = (active: number[], done: number[] = []) => [
        { title: "Array", cells: values, active, done },
        { title: "Waiting indexes (top on the right)", look: "stack" as const,  cells: waiting },
        { title: "Next greater", cells: result, done },
      ];
      values.forEach((value, i) => {
        while (waiting.length && values[waiting.at(-1)!] < value) {
          const answered = waiting.pop()!;
          result[answered] = value;
          step("result[waiting.pop()]", `${value} > ${values[answered]}`, `${value} is the answer for index ${answered}, which stops waiting.`, rows([i], [answered]), { i }, ask(`${values[answered]} is waiting for a bigger number, and ${value} comes. Is that the answer?`, ["Yes", "No"], "Yes"));
        }
        const top = waiting.at(-1);
        waiting.push(i);
        step("waiting.push(i)", `${value} waits`, "Nothing bigger has come after it yet.", rows([i]), { i }, top === undefined ? undefined : ask(`${values[top]} is waiting for a bigger number, and ${value} comes. Is that the answer?`, ["Yes", "No"], "No"));
      });
      step("return result", "Done", waiting.length === 1 ? "The one still waiting has no bigger number to its right." : `The ${waiting.length} still waiting have no bigger number to their right.`, rows([]));
      return result;
    },
  }),

  "reverse-polish-notation": lesson({
    input: { tokens: words("Numbers and + - *", { max: 9, allowed: "0123456789+-*" }) },
    check({ tokens }) {
      let depth = 0;
      for (const token of tokens) {
        if (/^\d+$/.test(token)) depth++;
        else if (/^[-+*]$/.test(token) && depth >= 2) depth--;
        else return "Each operator needs two numbers before it, for example 2 3 + 4 *.";
      }
      return depth === 1 ? undefined : "There must be one number left at the end. Add an operator.";
    },
    run({ tokens }, step) {
      const stack: number[] = [];
      const rows = (i: number | null, done = false) => [
        { title: "Input", cells: tokens, active: i === null ? [] : [i] },
        { title: topRight, look: "stack" as const,  cells: stack, [done ? "done" : "active"]: stack.length ? [stack.length - 1] : [] },
      ];
      tokens.forEach((token, i) => {
        if (!"+-*".includes(token)) {
          stack.push(Number(token));
          step("stack.push(Number(token))", `Push ${token}`, "A number waits until an operator needs it.", rows(i));
          return;
        }
        const right = stack.pop()!;
        const left = stack.pop()!;
        stack.push(token === "+" ? left + right : token === "-" ? left - right : left * right);
        step(token === "+" ? "left + right" : token === "-" ? "left - right" : "left * right", `${left} ${token === "*" ? "×" : token} ${right} = ${stack.at(-1)}`, "Two numbers leave the stack and their answer goes back on.", rows(i), { left, right }, ask(`Next is ${token === "*" ? "×" : token} . Which number goes back on the stack?`, token === "+" ? [left + right, left * right, left - right] : token === "-" ? [left - right, right - left, left + right] : [left * right, left + right, left - right], stack.at(-1)!));
      });
      step("return stack[0]", `The result is ${stack[0]}`, "One number is left.", rows(null, true));
      return stack[0];
    },
  }),
};
