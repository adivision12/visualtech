import assert from "node:assert/strict";
import { test } from "node:test";
import { subjects } from "./catalog.ts";
import { createSearchIndex, searchLessons } from "./search.ts";

const index = createSearchIndex(subjects);
const find = (query: string) => searchLessons(index, query).map(({ title }) => title);

test("every lesson can be found by its own title", () => {
  for (const { title } of index) assert.equal(find(title)[0], title);
});

test("finds lessons by the start of a word, in any order and case", () => {
  assert.equal(find("bin")[0], "Binary search");
  assert.equal(find("SEARCH binary")[0], "Binary search");
  assert.ok(!find("nary").includes("Binary search"));
});

test("finds the names people use for the same lesson", () => {
  assert.equal(find("kadane")[0], "Maximum subarray");
  assert.equal(find("dutch national flag")[0], "Sort three colours");
  assert.equal(find("kmp")[0], "Knuth–Morris–Pratt");
  assert.equal(find("hashmap")[0], "Hash table");
  assert.ok(find("bfs").includes("Breadth-first search"));
});

test("finds a name in code with and without a space", () => {
  assert.equal(find("useEffect")[0], "useEffect");
  assert.equal(find("use effect")[0], "useEffect");
  assert.equal(find("cache components")[0], "Static shell, fresh holes");
  assert.equal(find("strict mode")[0], "Clean up an effect");
  assert.equal(find("acid")[0], "Transactions");
});

test("ready lessons come before planned ones", () => {
  const slugs = searchLessons(index, "search").map(({ slug, titleText }) => titleText.startsWith("search") && Boolean(slug));
  assert.ok(slugs[0]);
});

test("planned lessons lead to the page that lists them", () => {
  assert.equal(searchLessons(index, "kruskal")[0].href, "/dsa/advanced");
});

test("an empty or unknown search finds nothing", () => {
  assert.deepEqual(find("  "), []);
  assert.deepEqual(find("zzz"), []);
});
