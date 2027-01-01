import { ask } from "../../../lib/questions.ts";
import { lesson, text } from "../lesson.ts";

const letters = "abcdefghijklmnopqrstuvwxyz";

export const textSearch = {
  "kmp-search": lesson({
    input: { text: text("Text", { allowed: letters }), pattern: text("Pattern to find", { allowed: letters, max: 5 }) },
    run({ text, pattern }, step) {
      const jump = [0];
      let length = 0;
      for (let i = 1; i < pattern.length; i++) {
        while (length > 0 && pattern[i] !== pattern[length]) length = jump[length - 1];
        if (pattern[i] === pattern[length]) length++;
        jump.push(length);
      }
      const rows = (i: number | null, matched: number, found = false) => [
        { title: "Text", cells: [...text], active: i === null || found ? [] : [i], done: i === null ? [] : Array.from({ length: matched }, (_, k) => i - k) },
        { title: "Pattern", cells: [...pattern], done: Array.from({ length: matched }, (_, k) => k) },
        { title: "Jumps", cells: jump },
      ];
      step("const jump = buildJumps", "Prepare the jumps", "Each number says how many letters still match after a mismatch behind this place.", rows(null, 0));
      let matched = 0;
      for (let i = 0; i < text.length; i++) {
        while (matched > 0 && text[i] !== pattern[matched]) {
          const old = matched;
          matched = jump[matched - 1];
          step("matched = jump[matched - 1]", `${text[i]} ≠ ${pattern[old]}, fall back`, matched ? `The last ${matched} letter${matched === 1 ? " still matches" : "s still match"} the start of the pattern.` : "Nothing can be kept, so begin the pattern again.", [{ title: "Text", cells: [...text], active: [i], done: Array.from({ length: matched }, (_, k) => i - 1 - k) }, ...rows(null, matched).slice(1)], { i, matched }, ask(`${text[i]} does not fit after ${old} matching letter${old === 1 ? "" : "s"}. How many can we keep?`, [matched, old, 0], matched));
        }
        const same = text[i] === pattern[matched];
        if (same) matched++;
        const found = matched === pattern.length;
        step(found ? "return i - matched" : "matched++", found ? "Whole pattern found" : same ? `${text[i]} matches` : `${text[i]} does not match`, found ? `It starts at index ${i - matched + 1}.` : same ? `${matched} of ${pattern.length} letters match so far.` : "No part of the pattern can end here.", rows(i, matched, found), { i, matched });
        if (found) return i - matched + 1;
      }
      step("return -1", "Not found", "The text ended first.", rows(null, 0), { matched });
      return -1;
    },
  }),

  "rabin-karp": lesson({
    input: { text: text("Text", { allowed: letters }), pattern: text("Pattern to find", { allowed: letters, max: 5 }) },
    run({ text, pattern }, step) {
      const size = pattern.length;
      const code = (letter: string) => letter.charCodeAt(0) - 96;
      const total = (part: string) => [...part].reduce((sum, letter) => sum + code(letter), 0);
      const rows = (extra = {}) => [{ title: "Text", cells: [...text], ...extra }, { title: "Pattern", cells: [...pattern] }];
      if (size > text.length) {
        step("size > text.length", "Too long", "The pattern is longer than the text.", rows());
        return -1;
      }
      const wanted = total(pattern);
      let sum = total(text.slice(0, size));
      step("wanted += code", `The pattern is ${wanted}`, `The first ${size} letters of the text add up to ${sum}.`, rows({ range: [0, size - 1] }), { wanted, sum });
      for (let start = 0; start + size <= text.length; start++) {
        const range: [number, number] = [start, start + size - 1];
        const span = Array.from({ length: size }, (_, i) => start + i);
        if (sum === wanted) {
          const same = text.slice(start, start + size) === pattern;
          step("sum === wanted", same ? "Same number, same letters" : "Same number, other letters", same ? `Found at index ${start}.` : "A false match. The letters differ, so go on.", rows({ range, [same ? "done" : "active"]: span }), { wanted, sum }, ask(`This window is ${sum} and the pattern is ${wanted}. What now?`, ["Skip it", "Check letters"], "Check letters"));
          if (same) return start;
        } else {
          step("sum === wanted", `${sum} ≠ ${wanted}`, "Different numbers cannot be the same word, so skip it.", rows({ range }), { wanted, sum }, ask(`This window is ${sum} and the pattern is ${wanted}. What now?`, ["Skip it", "Check letters"], "Skip it"));
        }
        if (start + size < text.length) {
          const enters = text[start + size];
          const leaves = text[start];
          sum += code(enters) - code(leaves);
          step("sum += code(text[start + size])", `Slide: + ${enters} - ${leaves}`, `Add ${code(enters)} and subtract ${code(leaves)}. The number is now ${sum}.`, rows({ range: [start + 1, start + size], active: [start + size] }), { wanted, sum });
        }
      }
      step("start + size <= text.length", "Not found", "No window matched.", rows({ range: [-1, -1] }), { wanted, sum });
      return -1;
    },
  }),
};
