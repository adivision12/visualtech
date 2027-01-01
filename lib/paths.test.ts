import assert from "node:assert/strict";
import { test } from "node:test";
import { lessonLinks, paths, pathsWith, slugsOf } from "./paths.ts";

test("paths use only lessons that are ready, each once", () => {
  for (const path of paths) {
    const slugs = slugsOf(path);
    for (const slug of slugs) assert.ok(slug in lessonLinks, `${path.name}: ${slug}`);
    assert.equal(new Set(slugs).size, slugs.length, path.name);
  }
  assert.equal(new Set(paths.map(({ slug }) => slug)).size, paths.length);
});

test("a lesson knows what comes next on each of its paths", () => {
  const [path] = pathsWith("closures");
  assert.equal(path.name, "Frontend interview");
  assert.equal(path.next?.title, "var and let in a loop");
  assert.equal(pathsWith("interview-mix")[0].next, undefined);
  assert.deepEqual(pathsWith("radix-sort"), []);
});
