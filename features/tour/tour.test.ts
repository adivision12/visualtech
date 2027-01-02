import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { createFilesLayout, createListsLayout, createScreenLayout, createTableLayout, createTimeLayout, createTourLayout, createTreeLayout, type Box } from "./layout.ts";
import { findTourFolder, loadTour, tourSlugs, tourSubjects, type Tour } from "./lessons.ts";
import { readItem, readLine, readLook, type FilesState, type FlowConfig, type ListsState, type PanelConfig, type PanelState, type ScreenLine, type ScreenState, type TableState, type TimeState, type TreeState } from "./panels.ts";
import { checkTypes } from "./real/check-types.ts";
import { runNode } from "./real/run-node.ts";
import { runReact } from "./real/run-react.ts";
import { runSql } from "./real/run-sql.ts";
import type { Frame } from "./tour.ts";

// ONLY=slug,slug runs a few lessons, while one is being written.
const only = process.env.ONLY?.split(",");
const all = tourSubjects.flatMap((subject) => tourSlugs(subject)).filter((slug) => !only || only.includes(slug));
const WIDTHS = [254, 311, 480, 720];
const framesOf = ({ lesson }: Tour) => [...lesson.intro, ...lesson.running, ...lesson.ending];

for (const slug of all) {
  const tour = loadTour(slug);
  const { steps, chapters } = tour.story;

  if (tour.run === "node") {
    test(`${slug}: the program prints what the lesson shows`, async () => {
      const real = await runNode(findTourFolder(slug)!.folder, tour.programs[0].name, tour.args);
      assert.deepEqual(steps.at(-1)!.prints.map(({ text }) => text), real);
    });
  }

  if (tour.run === "typescript") {
    const names = tour.programs.map(({ name }) => name);
    const folder = findTourFolder(slug)!.folder;
    const frames = framesOf(tour);

    test(`${slug}: the real compiler says what the lesson shows`, () => {
      const { errors, typesOf } = checkTypes(folder, names);
      const open = new Set(errors);
      frames.forEach(([title, , { error, hover = {} } = {}], i) => {
        const { file, lines } = steps[i];
        for (const [name, type] of Object.entries(hover)) {
          assert.ok(lines, `${title}: a hover needs a line`);
          const real = typesOf(names[file], lines, name);
          assert.ok(real.includes(type), `${title}: ${name} is ${real.join(" or ") || "not there"}, not ${type}`);
        }
        if (!error) return;
        assert.ok(lines, `${title}: an error needs a line`);
        const isSame = (message: string) => (error.endsWith("…") ? message.startsWith(error.slice(0, -1)) : message === error);
        const found = [...open].find(({ file: place, line, message }) => place === names[file] && line >= lines[0] && line <= lines[1] && isSame(message));
        assert.ok(found, `${title}: the compiler does not say this. It says: ${JSON.stringify(errors, null, 1)}`);
        open.delete(found);
      });
      assert.deepEqual([...open], [], "errors that the lesson does not show");
    });

    test(`${slug}: the program prints what the lesson shows`, async () => {
      const said = frames.flatMap(([, , { print } = {}]) => print ?? []).map((text) => text.replace(/^!/, ""));
      const real = names.some((name) => name.endsWith(".tsx")) ? [] : await runNode(folder, names[0], tour.args);
      assert.deepEqual(said, real);
    });
  }

  if (tour.run === "sql") {
    test(`${slug}: a real database gives the answers of the lesson`, () => {
      const { tables, answers } = runSql(findTourFolder(slug)!.folder, tour.programs[0].name);
      const plain = ({ rows }: TableState) => rows.map((row) => row.map((cell) => readLook(cell).text));
      const pick = (columns: string[], rows: Record<string, string>[]) => rows.map((row) => columns.map((name) => row[name] ?? `no column ${name}`));
      for (const [name, config] of Object.entries(tour.panels)) {
        if (config.kind !== "table" || !tables[name]) continue;
        assert.deepEqual(plain(steps[0].panels[name] as TableState), pick(config.columns, tables[name]), `the table ${name} at the start`);
      }
      const seen = new Set<number>();
      framesOf(tour).forEach(([title, , { query, print } = {}], i) => {
        if (!query) return;
        seen.add(query);
        const { rows, error, text } = answers[query - 1];
        if (error) return assert.deepEqual([print].flat(), [`!${error}`], title);
        // The plan of a query is a long text, so it stands in the console.
        if (text.startsWith("EXPLAIN")) return assert.deepEqual([print].flat(), rows.map(({ detail }) => detail), title);
        const state = steps[i].panels.result as TableState;
        assert.deepEqual(plain(state), pick(state.columns, rows), `${title}: ${text}`);
        assert.equal(state.none, rows.length === 0, `${title}: "none" is for an answer without rows`);
      });
      answers.forEach(({ rows, error, text }, i) => assert.ok(seen.has(i + 1) || (!error && rows.length === 0), `no step shows the answer of: ${text}`));
    });
  }

  if (tour.run === "react") {
    test(`${slug}: the real React prints and shows what the lesson does`, async () => {
      const frames = framesOf(tour);
      const { parts, problems } = await runReact(join(findTourFolder(slug)!.folder, tour.programs[0].name), frames);
      assert.deepEqual(problems, []);
      const shown = partsOf(tour, frames);
      assert.deepEqual(shown.map(({ prints }) => prints), parts.map(({ prints }) => prints), "printed, for each thing the person does");
      if (shown.some(({ screens }) => screens.length)) assert.deepEqual(shown.map(({ screens }) => screens), parts.map(({ screens }) => screens), "on the screen");
    });
  }

  test(`${slug}: the story and its questions work`, () => {
    assert.ok(steps.length >= 10 && steps.length <= 26, `${steps.length} steps`);
    for (const { result, reason, lines, file } of steps) {
      assert.ok(result.length <= 50 && reason.length <= 150, `${result}: ${reason}`);
      assert.match(reason, /[.!?"]$/, reason);
      const count = tour.programs[file].lines.length;
      if (lines) assert.ok(lines[0] >= 1 && lines[0] <= lines[1] && lines[1] <= count, `${result}: line ${lines} of ${count}`);
    }
    assert.ok(tour.lesson.running.filter(([, , change]) => change && Object.keys(change).some((name) => name in tour.panels)).length >= tour.lesson.running.length * 0.7, "the picture changes too rarely");
    const questions = steps.flatMap(({ ask }, index) => (ask ? [{ index, ...ask }] : []));
    assert.ok(questions.length >= 2 && questions.length <= 4, `${questions.length} questions`);
    for (const { index, answer, options } of questions) {
      assert.ok(index > chapters[1].start, `nothing has run before this question: ${answer}`);
      assert.ok(options.every((option) => option.length <= (options.length > 2 ? 18 : 24)), options.join());
      // The step has to show the answer in its own words.
      const words = answer.toLowerCase().match(/\w+/g)!.filter((word) => !["it", "no", "the", "yes", "is", "a"].includes(word));
      const { result, reason } = steps[index];
      assert.ok(words.length === 0 || words.some((word) => `${result} ${reason}`.toLowerCase().split(/\W+/).includes(word)), `${answer}: ${result} ${reason}`);
    }
  });

  test(`${slug}: the texts and the code fit`, () => {
    for (const { name, lines } of tour.programs) {
      assert.ok(lines.length <= 30, `${name} has ${lines.length} lines`);
      for (const line of lines) assert.ok(line.length <= 64, `${name} has a long line: ${line}`);
    }
    for (const [question, answer] of tour.interview) assert.ok(question.length <= 110 && answer.length <= 420, question);
    const files = readdirSync(findTourFolder(slug)!.folder).filter((file) => /\.(jsx?|tsx?|mjs|cjs)$/.test(file) && file !== "lesson.json");
    for (const file of files) assert.ok(tour.programs.some(({ name }) => name === file) || tour.programs.some(({ lines }) => lines.some((line) => line.includes(file))), `${file} is not used`);
  });

  test(`${slug}: nothing overlaps or leaves the picture`, () => {
    for (const width of WIDTHS) {
      const layout = createTourLayout(tour.panels, steps, width);
      assert.ok(layout.height <= (width < 400 ? 560 : 620), `${layout.height} px high at ${width} px`);
      for (const prints of new Set(steps.map(({ prints }) => prints))) checkBoxes(prints.map(({ id }) => layout.prints[id]), width, `console at ${width} px`);
      for (const [name, config] of Object.entries(tour.panels)) {
        checkPanel(config, steps.map(({ panels }) => panels[name]), layout.places[name].inner.width, `${name} at ${width} px`);
      }
    }
  });
}

// What the lesson prints and shows, cut where the person does something.
function partsOf({ panels, story: { steps } }: Tour, frames: Frame[]) {
  const screen = Object.keys(panels).find((name) => panels[name].kind === "screen" && !("sketch" in panels[name]));
  const parts: { prints: string[]; screens: ScreenLine[][] }[] = [{ prints: [], screens: [] }];
  let last = "[]";
  steps.forEach(({ prints, panels: states }, i) => {
    const { click, type, wait } = frames[i][2] ?? {};
    if (click || type || wait) parts.push({ prints: [], screens: [] });
    parts.at(-1)!.prints.push(...prints.slice(steps[i - 1]?.prints.length ?? 0).map(({ text }) => text));
    if (!screen) return;
    const { lines } = states[screen] as ScreenState;
    if (JSON.stringify(lines) === last) return;
    last = JSON.stringify(lines);
    parts.at(-1)!.screens.push(lines);
  });
  return parts;
}

function checkPanel(config: PanelConfig, states: PanelState[], width: number, where: string) {
  switch (config.kind) {
    case "tree": {
      const { places } = createTreeLayout(states as TreeState[], width);
      for (const { nodes } of states as TreeState[]) checkBoxes(Object.keys(nodes).map((name) => places[name]), width, where);
      for (const { send = [], notes = {} } of states as TreeState[]) {
        for (const [name, text] of Object.entries(notes)) {
          const middle = places[name].x + places[name].width / 2;
          const half = (text.length * 6.9 + 12) / 2;
          assert.ok(middle - half >= -12 && middle + half <= width + 12, `the note "${text}" is too long: ${where}`);
        }
        for (const [, , text] of send) assert.ok(text.length <= 22, `"${text}" is too long: ${where}`);
      }
      return;
    }
    case "screen": {
      const { height } = createScreenLayout(states as ScreenState[]);
      assert.ok(height <= 330, `${height} px high: ${where}`);
      for (const { lines } of states as ScreenState[]) {
        for (const line of lines) {
          const parts = [line].flat();
          const needed = parts.reduce((total, text) => total + widthOf(text), 8 * (parts.length - 1));
          assert.ok(needed <= width - 24, `"${parts.join(" ")}" needs ${Math.round(needed)} px: ${where}`);
        }
      }
      return;
    }
    case "lists": {
      const layout = createListsLayout(config, states as ListsState[], width);
      for (const state of states as ListsState[]) {
        checkBoxes(Object.values(layout.placesAt(state)), width, where);
        for (const [name, items] of Object.entries(state.lists)) for (const item of items) assert.ok(layout.fits(name, readItem(item).text), `"${item}" does not fit: ${where}`);
        const ids = Object.values(state.lists).flat().map((item) => readItem(item).id);
        assert.equal(new Set(ids).size, ids.length, `something is in two lists at once: ${ids}`);
      }
      for (const title of Object.values(config.lists)) assert.ok(title.length * 7.4 <= Object.values(layout.areas)[0].width - 16 || config.rows, title);
      return;
    }
    case "time": {
      const { xOf } = createTimeLayout(config, states as TimeState[], width);
      for (const [lane, from, to, text = ""] of (states.at(-1) as TimeState).bars) assert.ok(text.length * 7 + 4 <= xOf(to) - xOf(from), `"${text}" does not fit into the bar of ${lane}: ${where}`);
      let before = 0;
      for (const { now } of states as TimeState[]) {
        assert.ok(now >= before && now <= config.end, `the time goes back or too far: ${where}`);
        before = now;
      }
      return;
    }
    case "files": {
      const layout = createFilesLayout(states as FilesState[], width);
      for (const row of layout.rows) assert.ok(layout.fits(row), `${row.path} and its label do not fit: ${where}`);
      const paths = layout.rows.map(({ path }) => path);
      for (const { on, bad, labels } of states as FilesState[]) for (const path of [...on, ...bad, ...Object.keys(labels)]) assert.ok(paths.includes(path), `${path} is not there`);
      return;
    }
    case "table": {
      assert.ok(createTableLayout(states as TableState[], width).needed <= width, `the table is too wide: ${where}`);
      for (const { columns, rows } of states as TableState[]) for (const row of rows) assert.equal(row.length, columns.length, `${row}: ${where}`);
      return;
    }
    case "flow":
      checkFlow(config, width, where);
  }
}

function checkFlow({ parts }: FlowConfig, width: number, where: string) {
  const columns = Math.max(...Object.values(parts).map(({ at }) => at[0])) + 1;
  const room = Math.min(160, (width / columns) * 0.74);
  // The longest word of a name cannot be cut.
  for (const { label } of Object.values(parts)) for (const word of label.split(/[ -]/)) assert.ok(word.length * (width < 400 ? 6.8 : 7.4) <= room, `"${label}" does not fit: ${where}`);
}

const widthOf = (line: string) => {
  const { kind, text } = readLine(line);
  const letter = kind === "title" ? 9.6 : 7.5;
  const extra = { title: 0, button: 24, input: 30, item: 14, check: 26, link: 0, error: 20, loading: 8, image: 40, text: 0 }[kind];
  return text.length * letter + extra;
};

function checkBoxes(places: Box[], width: number, where: string) {
  places.forEach((a, i) => {
    assert.ok(a.x >= -1 && a.y >= 0 && a.x + a.width <= width + 1, `something leaves the picture: ${where}`);
    for (const b of places.slice(i + 1)) {
      const isApart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
      assert.ok(isApart, `two things overlap: ${where}`);
    }
  });
}
