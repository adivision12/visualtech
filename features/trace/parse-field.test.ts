import assert from "node:assert/strict";
import { test } from "node:test";
import { edges, number, numbers, pairs, text, tree, words } from "./lesson.ts";
import { allTraceLessons } from "./find-lesson.ts";
import { formatField, parseField } from "./parse-field.ts";

test("every example survives being shown in the form and read back", () => {
  for (const [slug, { input }] of Object.entries(allTraceLessons())) {
    for (const field of Object.values(input)) {
      const { value, error } = parseField(field, formatField(field));
      assert.deepEqual(value, field.value, slug);
      assert.equal(error, undefined, slug);
    }
  }
});

test("explains input that cannot be used", () => {
  const problem = (field: Parameters<typeof parseField>[0], input: string) => parseField(field, input).error ?? "";
  assert.match(problem(numbers("", { sorted: true }), "3 1"), /smallest first/);
  assert.match(problem(numbers("", { min: 0 }), "3 -1"), /-1 is too small/);
  assert.match(problem(number("", { max: 5 }), "9"), /too big/);
  assert.match(problem(number(""), " "), /Enter a number/);
  assert.match(problem(number(""), "1.5"), /whole number/);
  assert.match(problem(text("", { allowed: "abc" }), "aB"), /small letter/);
  assert.match(problem(text("", { allowed: "()" }), "(x"), /not allowed/);
  assert.match(problem(words("", { max: 2 }), "a b c"), /2 or fewer/);
  assert.match(problem(tree(""), "- 2"), /top of the tree/);
  assert.match(problem(tree(""), "1 - 3 4"), /4 has no parent/);
  assert.match(problem(tree(""), "1 x"), /not a whole number/);
  assert.match(problem(edges(""), "0-1-4"), /not a connection/);
  assert.match(problem(edges("", { weighted: true }), "0-1"), /like 0-1-4/);
  assert.match(problem(edges(""), "0-9"), /9 is too big/);
  assert.match(problem(edges(""), "2-2"), /to itself/);
  assert.match(problem(edges(""), "0-1 1-0"), /connected twice/);
  assert.match(problem(pairs(""), "1-2 5"), /not a pair/);
});
