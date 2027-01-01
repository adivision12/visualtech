import assert from "node:assert/strict";
import { test } from "node:test";
import { findTraceLesson } from "../trace/find-lesson.ts";
import { draw } from "./draw.ts";
import { record, show } from "./recorder.ts";
import { samples } from "./samples.ts";

const answerOf = (slug: string, input: number[]) => show(record(findTraceLesson(slug).code.join("\n"), [input]).answer);

for (const [slug, { samples: list }] of Object.entries(samples)) {
  for (const { title, code, input, isRight } of list) {
    test(`${slug}, "${title}": ${isRight ? "gives the right answer" : "its input shows the mistake"}`, () => {
      const isSame = (values: number[]) => {
        const { answer, outcome } = record(code, [values]);
        return outcome === "finished" && show(answer) === answerOf(slug, values);
      };
      assert.equal(isSame(input), isRight);
      if (!isRight) return;
      for (let n = 0; n < 200; n++) {
        const values = Array.from({ length: 1 + (n % 8) }, (_, i) => ((n * 7 + i * i * 5 + i * n) % 13) - 6);
        assert.ok(isSame(values), show(values));
      }
    });

    test(`${slug}, "${title}": can be drawn`, () => {
      const steps = draw(record(code, [input]));
      assert.ok(steps.length > 3 && steps.length <= 41, `${steps.length} steps`);
      const rowCount = steps[0].rows.length;
      for (const { rows, line, result, reason } of steps) {
        assert.equal(rows.length, rowCount, "rows must keep their place");
        assert.ok(line >= 1 && line <= code.split("\n").length);
        assert.ok(result.length <= 40 && reason.length <= 160, `${result} / ${reason}`);
        for (const { cells, active = [], done = [], pointers = {} } of rows) {
          for (const at of [...active, ...done, ...Object.values(pointers)]) assert.ok(at >= 0 && at < cells.length);
        }
      }
    });
  }
}

const textsOf = (code: string, input: number[]) => draw(record(code, [input])).map(({ result }) => result);

test("a for...of loop points at the value it is working on", () => {
  const steps = draw(record(samples["find-maximum"].samples[0].code, [[7, 3]]));
  const change = steps.find(({ result }) => result.startsWith("largest: -Infinity"))!;
  assert.deepEqual(change.rows[0].pointers, { value: 0 });
});

test("a swap, a copy and an array that grows each have their own words", () => {
  assert.ok(textsOf("function f(a) {\n  [a[0], a[1]] = [a[1], a[0]];\n  return a;\n}", [1, 2]).includes("Swap 1 and 2"));
  assert.ok(textsOf("function f(a) {\n  a[0] = a[1];\n  return a;\n}", [1, 2]).includes("a[0]: 1 → 2"));
  assert.ok(textsOf("function f(a) {\n  const b = [];\n  b.push(a[0]);\n  return b;\n}", [1, 2]).includes("Add 1 to b"));
});

test("the last step says what the right answer is", () => {
  const code = "function f(a) {\n  return a[0];\n}";
  assert.equal(draw(record(code, [[1, 2]]), { answer: 2 }).at(-1)!.reason, "The right answer is 2.");
});

test("code with helpers, callbacks and objects can also be drawn", () => {
  for (const code of [
    "function f(a) {\n  const swap = (i, j) => {\n    [a[i], a[j]] = [a[j], a[i]];\n  };\n  swap(0, 2);\n  return a;\n}",
    "function f(a) {\n  let sum = 0;\n  a.forEach((x) => {\n    sum += x;\n  });\n  return sum;\n}",
    "function f(a) {\n  const count = new Map();\n  for (const x of a) {\n    count.set(x, (count.get(x) ?? 0) + 1);\n  }\n  return count.size;\n}",
    "function f(a) {\n  return a.map((x) => [x, x]);\n}",
    "function f(a) {\n  a.sort((x, y) => y - x);\n  return a[0];\n}",
    "function f(a) {\n  const copy = [...a].reverse();\n  const other = copy.slice(1);\n  return other.concat(copy);\n}",
    "function f(a) {\n  a = null;\n  return a[0];\n}",
  ]) {
    const steps = draw(record(code, [[3, 1, 2]]));
    assert.ok(steps.length >= 2, code);
  }
});

test("only a right answer turns green", () => {
  const code = "function f(a) {\n  let best = 0;\n  best = a[0];\n  return best;\n}";
  const box = (expected?: { answer: unknown }) => draw(record(code, [[1, 2]]), expected).at(-1)!.rows[1];
  assert.deepEqual([box().done, box().active], [[0], []]);
  assert.deepEqual([box({ answer: 2 }).done, box({ answer: 2 }).active], [[], [0]]);
});

test("the bubble points at the variable a step is about", () => {
  const steps = draw(record(samples["move-zeroes"].samples[0].code, [[0, 5]]));
  const step = steps.find(({ result }) => result === "write moves to 1")!;
  assert.deepEqual(step.rows[0].focus, [1]);
});
