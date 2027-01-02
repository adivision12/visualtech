import assert from "node:assert/strict";
import { test } from "node:test";
import { jsSlugs } from "../features/javascript/lessons.ts";
import { systemSlugs } from "../features/system/lessons.ts";
import { tourSlugs, tourSubjects } from "../features/tour/lessons.ts";
import { readyLessons, subjects } from "./catalog.ts";
import { dsaSlugs } from "./dsa-content.ts";

const ready = subjects.flatMap(({ levels }) => levels.flatMap(readyLessons));

test("the catalog lists exactly the lessons that have content, once each", () => {
  assert.deepEqual(ready.map(({ slug }) => slug).toSorted(), [...systemSlugs(), ...dsaSlugs(), ...jsSlugs(), ...tourSubjects.flatMap((subject) => tourSlugs(subject))].toSorted());
});

test("every ready lesson says what it is about", () => {
  for (const { title, summary } of ready) assert.ok(summary, title);
});

test("a topic is either ready or planned, never half of each", () => {
  for (const { topics } of subjects.flatMap(({ levels }) => levels)) {
    for (const { name, lessons } of topics) {
      assert.equal(new Set(lessons.map(({ slug }) => Boolean(slug))).size, 1, name);
    }
  }
});
