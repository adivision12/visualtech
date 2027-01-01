import { ask } from "../../../lib/questions.ts";
import { lesson, text } from "../lesson.ts";

const letters = "abcdefghijklmnopqrstuvwxyz";
const entries = (map: Map<string, number>) => [...map].map(([key, count]) => `${key}: ${count}`);

export const strings = {
  palindrome: lesson({
    input: { word: text("Word", { allowed: letters }) },
    run({ word }, step) {
      const cells = [...word];
      const done: number[] = [];
      let left = 0;
      let right = word.length - 1;
      while (left < right) {
        const same = word[left] === word[right];
        step("word[left] !== word[right]", `${word[left]} ${same ? "=" : "≠"} ${word[right]}`, same ? "They match, so move inwards." : "They differ, so this is not a palindrome.", [{ cells, active: [left, right], done, pointers: { left, right } }], { left, right });
        if (!same) return false;
        done.push(left, right);
        left++;
        right--;
      }
      step("return true", "Palindrome", "Every pair matched. A letter alone in the middle needs no partner.", [{ cells, done: cells.map((_, i) => i) }], { left, right });
      return true;
    },
  }),

  anagram: lesson({
    input: { a: text("First word", { allowed: letters }), b: text("Second word", { allowed: letters }) },
    run({ a, b }, step) {
      const counts = new Map<string, number>();
      const rows = (one: number[], two: number[]) => [
        { title: "First word", cells: [...a], active: one },
        { title: "Second word", cells: [...b], active: two },
        { title: "Letters left", cells: entries(counts), look: "chips" as const },
      ];
      if (a.length !== b.length) {
        step("a.length !== b.length", "Different lengths", "One word has more letters, so they cannot match.", rows([], []));
        return false;
      }
      [...a].forEach((letter, i) => {
        counts.set(letter, (counts.get(letter) ?? 0) + 1);
        step("(counts.get(letter) ?? 0) + 1", `Add ${letter}`, `The box now holds ${letter} ${counts.get(letter)} time${counts.get(letter) === 1 ? "" : "s"}.`, rows([i], []), { letter });
      });
      for (const [i, letter] of [...b].entries()) {
        if (!counts.get(letter)) {
          step("!counts.get(letter)", `No ${letter} left`, "The second word needs a letter the first one cannot give.", rows([], [i]), { letter });
          return false;
        }
        counts.set(letter, counts.get(letter)! - 1);
        step("counts.get(letter) - 1", `Take ${letter}`, "It was in the box, so carry on.", rows([], [i]), { letter });
      }
      step("return true", "Anagram", "Every letter was used exactly once.", rows([], []));
      return true;
    },
  }),

  "first-unique-letter": lesson({
    input: { word: text("Word", { allowed: letters }) },
    run({ word }, step) {
      const cells = [...word];
      const counts = new Map<string, number>();
      const counted = () => ({ title: "Counts", cells: entries(counts), look: "chips" as const });
      cells.forEach((letter, i) => {
        counts.set(letter, (counts.get(letter) ?? 0) + 1);
        step("(counts.get(letter) ?? 0) + 1", `Count ${letter}`, `Seen ${counts.get(letter)} time${counts.get(letter) === 1 ? "" : "s"} so far.`, [{ cells, active: [i] }, counted()], { letter });
      });
      for (let i = 0; i < cells.length; i++) {
        const unique = counts.get(cells[i]) === 1;
        step("=== 1) return i", unique ? `${cells[i]} appears once` : `${cells[i]} appears ${counts.get(cells[i])} times`, unique ? `Index ${i} is the answer.` : "Not unique, so check the next letter.", [{ cells, [unique ? "done" : "active"]: [i], pointers: { i } }, counted()], { i }, ask(`Next is ${cells[i]}. Look at the counts. Is it the answer?`, ["Yes", "No"], unique ? "Yes" : "No"));
        if (unique) return i;
      }
      step("return -1", "None", "Every letter appears more than once.", [{ cells }, counted()]);
      return -1;
    },
  }),
};
