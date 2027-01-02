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
  const path = pathsWith("closures").find(({ slug }) => slug === "frontend-interview");
  assert.equal(path?.next?.title, "var and let in a loop");
  assert.equal(pathsWith("news-feed")[0].next, undefined);
  assert.deepEqual(pathsWith("radix-sort"), []);
});

test("the time of a path fits its number of lessons", () => {
  for (const path of paths) {
    const match = path.time.match(/(\d+) weeks, (?:1 or )?(\d+) lessons? a (day|week)$/);
    assert.ok(match, path.time);
    const lessons = Number(match[1]) * Number(match[2]) * (match[3] === "day" ? 7 : 1);
    assert.ok(Math.abs(lessons - slugsOf(path).length) <= 6, `${path.name}: ${slugsOf(path).length} lessons, but time for ${lessons}`);
  }
});
