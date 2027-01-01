import assert from "node:assert/strict";
import { test } from "node:test";
import { loadPrograms } from "../lib/load-programs.ts";
import { languages, nameIn, parseProgram, sectionOf, type Programs } from "../lib/program.ts";
import { shownLessons } from "./code/cases.ts";

// Shown in the table of variables, but named differently in the code on purpose.
const notInCode = new Set(["search-tree-insert side"]);

for (const { slug, code, cases, variables } of shownLessons()) {
  test(`${slug}: every language marks the lines the animation highlights`, () => {
    const programs = loadPrograms(slug);
    const highlighted = [...new Set(cases.flatMap(({ lines }) => lines))];
    for (const language of Object.keys(programs) as (keyof Programs)[]) {
      const { lines, marks } = programs[language];
      for (const line of highlighted) assert.ok(marks[line], `${language} has no line marked @${line}: ${code[line - 1]}`);
      for (const mark of Object.keys(marks)) {
        assert.ok(highlighted.includes(Number(mark)), `${language}: @${mark} is never highlighted`);
      }
      assert.doesNotMatch(lines.join("\n"), /@\d|\t| $/m, language);
      assert.ok(Math.max(...lines.map((line) => line.length)) <= 100, `${language} has a very long line`);

      const hasWord = (text: string, word: string) => new RegExp(String.raw`\b${word}\b`).test(text);
      for (const name of variables) {
        if (!hasWord(code.join("\n"), name) || notInCode.has(`${slug} ${name}`)) continue;
        const shown = nameIn(language, programs[language], name);
        assert.ok(hasWord(lines.join("\n"), shown), `${language} shows the variable ${shown}, which its code does not have`);
      }
    }
  });
}

test("marks and names are read and not shown", () => {
  const { lines, marks, names } = parseProgram("# names: sum=total a=b\nx = 1  # @2 @3\ny = 2  # @3\n# a real comment\n", "a.py");
  assert.deepEqual(lines, ["x = 1", "y = 2", "# a real comment"]);
  assert.deepEqual(marks, { 2: [1, 1], 3: [1, 2] });
  assert.deepEqual(names, { sum: "total", a: "b" });
  assert.throws(() => parseProgram("x  // @1\ny\nz  // @1", "a.java"), /a\.java.*@1/);
});

test("one method of a program keeps its own line numbers", () => {
  const whole = parseProgram("a  // @1\nb  // @2\n\nc  // @4\nd  // @5", "a.java");
  assert.deepEqual(sectionOf(whole, { index: 0, firstLine: 1 }), { lines: ["a", "b"], marks: { 1: [1, 1], 2: [2, 2] }, names: {} });
  assert.deepEqual(sectionOf(whole, { index: 1, firstLine: 4 }), { lines: ["c", "d"], marks: { 1: [1, 1], 2: [2, 2] }, names: {} });
});

test("camelCase becomes snake_case in Python only", () => {
  assert.equal(nameIn("python", { names: {} }, "leftMax"), "left_max");
  assert.equal(nameIn("java", { names: {} }, "leftMax"), "leftMax");
  assert.equal(languages.length, 4);
});
