import assert from "node:assert/strict";
import { test } from "node:test";
import { exampleOf } from "../trace/lesson.ts";
import { allTraceLessons } from "../trace/find-lesson.ts";
import { CodeError } from "./instrument.ts";
import { record, show } from "./recorder.ts";

const plain = (source: string, args: unknown[]) => {
  const name = /^(?:async )?function (\w+)/.exec(source.trim())![1];
  return new Function(`"use strict"; ${source}\nreturn ${name};`)()(...structuredClone(args));
};

test("recording never changes the answer of any lesson's code", () => {
  let checked = 0;
  for (const [slug, lesson] of Object.entries(allTraceLessons())) {
    if (!lesson.code[0].startsWith("function")) continue;
    const source = lesson.code.join("\n");
    const args = lesson.harness?.args?.(exampleOf(lesson)) ?? Object.values(exampleOf(lesson));
    const { answer, outcome } = record(source, args);
    assert.equal(outcome, "finished", slug);
    assert.equal(show(answer), show(plain(source, args)), slug);
    checked++;
  }
  assert.ok(checked > 70, `${checked}`);
});

const unusual: Record<string, string> = {
  "no braces or semicolons": "function f(a) {\n let s = 0\n for (let i = 0; i < a.length; i++) if (a[i] > 1) s += a[i]; else s--\n return s\n}",
  "arrow functions": "function f(a) { return a.map((x) => ({ v: x })).filter(({ v }) => v > 1).reduce((s, { v }) => s + v, 0) }",
  "a callback with a body": "function f(a) { let s = 0; a.forEach((x, i) => { if (i > 0) { s += x } }); return s }",
  labels: "function f(a) { let n = 0; outer: for (const x of a) { for (const y of a) { if (y > x) continue outer; if (x === 3) break outer; n++ } } return n }",
  "while and do": "function f(a) { let i = 0; while (true) { if (i >= a.length) break; i++ } do i--; while (i > 1); return i }",
  switch: "function f(a) { let s = ''; for (const x of a) switch (x) { case 1: s += 'a'; break; case 2: { s += 'b' } default: s += 'c' } return s }",
  "try and throw": "function f(a) { try { if (a[0]) throw new Error('x'); return 1 } catch (e) { return e.message } finally { a.pop() } }",
  "spread and patterns": "function f([first, ...rest]) { const [a = 9, b] = rest; let { length } = rest; [rest[0], rest[1]] = [b, a]; return [first, ...rest, length] }",
  "var in a block": "function f(a) { if (a.length) { var x = a[0] } return x }",
  "a helper that calls itself": "function f(a) { const sum = (i) => { if (i === a.length) return 0; return a[i] + sum(i + 1) }; return sum(0) }",
  "an array with changing length": "function f(a) { const out = []; while (a.length) out.push(a.shift() * 2); return out }",
  "assignments inside": "function f(a) { let w = 0, x; for (let r = 0; r < a.length; r++) a[w++] = x = a[r] * 2; a.length = w; return [x, ...a] }",
  "changing several at once": "function f(a) { let i = 0, j = a.length - 1; for (; i < j; i++, j--) { const t = a[i]; a[i] = a[j]; a[j] = t } return a }",
  "no loop condition": "function f(a) { for (let i = 0; ; i++) { if (a[i] === undefined) return i } }",
  "optional and default": "function f(a, b = a?.[0] ?? 7) { const m = new Map(); m.set(a[0], b); return m.get(a[0])?.toString() }",
  "a for...in loop": "function f(a) { let s = 0; for (const i in a) s += a[i]; return s }",
  "functions in variables": "function f(a) { const max = function (x, y) { return x > y ? x : y }; return a.reduce(max) }",
  "a comma in brackets": "function f(a) { let i = 0; return a[(i++, i)] }",
  "text in backticks": "function f(a) { return `${a[0]}-${a.length}` }",
  "a loop function that keeps its variable": "function f(a) { const all = []; for (let i = 0; i < a.length; i++) { all.push(() => i) } return all.map((g) => g()) }",
  "typeof and delete": "function f(a) { const o = { k: 1 }; delete o['k']; return [typeof nope, Object.keys(o).length] }",
};

for (const [name, source] of Object.entries(unusual)) {
  test(`recording keeps the answer with ${name}`, () => {
    const { answer, outcome } = record(source, [[1, 2, 3]]);
    assert.equal(outcome, "finished");
    assert.equal(show(answer), show(plain(source, [[1, 2, 3]])));
  });
}

const findMaximum = "function findMaximum(values) {\n  let largest = values[0];\n  for (let i = 1; i < values.length; i++) {\n    if (values[i] > largest) largest = values[i];\n  }\n  return largest;\n}";

test("a step knows its line, the values it used and what it looked at", () => {
  const input = [5, 12];
  const { steps, pointers } = record(findMaximum, [input]);
  const check = steps.find(({ kind }) => kind === "if")!;
  assert.deepEqual([check.line, check.filled, check.value], [4, "12 > 5", true]);
  assert.deepEqual(check.reads.map(({ index }) => index), [1]);
  assert.deepEqual(pointers, [["i", "values"]]);
  assert.deepEqual(steps.at(-1)!.value, 12);
  assert.deepEqual(input, [5, 12]);
});

test("an endless loop is stopped, and its first steps are kept", () => {
  for (const source of ["function f() { while (true) {} }", "function f() { for (;;); }", "function f() { return f() }"]) {
    const { outcome, steps } = record(source, []);
    assert.notEqual(outcome, "finished", source);
    assert.ok(steps.length > 1 && steps.length <= 301);
  }
});

test("an error names its line", () => {
  const { outcome, steps } = record("function f(a) {\n  let x = 1;\n  x = missing + 1;\n  return x;\n}", [[1]]);
  assert.equal(outcome, "error");
  assert.deepEqual([steps.at(-1)!.line, steps.at(-1)!.message], [3, "missing is not defined"]);
  assert.throws(() => record("function f() {\n  let = ;\n}", []), (error) => error instanceof CodeError && error.line === 2);
  assert.throws(() => record("let a = 1;", []), /no function/);
});
