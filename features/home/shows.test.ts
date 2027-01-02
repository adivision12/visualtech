import assert from "node:assert/strict";
import { test } from "node:test";
import { createLayout } from "../stage/layout.ts";
import { createSystemLayout } from "../system/layout.ts";
import { createTourLayout } from "../tour/layout.ts";
import { createShows, showsOf } from "./shows.ts";

const WIDTH = 555; // of the picture on a laptop
const ROOM = 345; // below the tabs and above the sentence, when the window is 650 px high

const all = [...new Set(["use-state", "bubble-sort", "message-queue", ...Object.values(showsOf).flat()])];

for (const show of createShows(all)) {
  if (show.kind === "js") continue; // its pictures are React files, which Node.js cannot open
  test(`${show.slug}: the example fits the first screen of a laptop`, () => {
    const { height } =
      show.kind === "tour"
        ? createTourLayout(show.panels, show.steps, WIDTH)
        : show.kind === "system"
          ? createSystemLayout(show.lesson, show.displays, WIDTH)
          : createLayout(show.scenes, WIDTH);
    assert.ok(height <= ROOM, `${Math.round(height)} px`);
  });
}

// On a higher window the picture grows with the panel, down to its edge and not past it.
for (const show of createShows(all)) {
  if (show.kind !== "tour") continue;
  test(`${show.slug}: the example fills a higher window`, () => {
    const room = ROOM + 130;
    const { height, places, console } = createTourLayout(show.panels, show.steps, WIDTH, room);
    const boxes = [...Object.values(places).map(({ outer }) => outer), ...(console ? [console] : [])];
    assert.equal(Math.round(height), room);
    assert.equal(Math.round(Math.max(...boxes.map(({ y, height }) => y + height))), room);
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const isApart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
        assert.ok(isApart, "two parts cover each other");
      }),
    );
  });
}
