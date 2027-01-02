import { JsPicture, pictureHeight } from "./javascript/js-picture";
import { isJsLesson, loadJsLesson } from "./javascript/lessons";
import { createSystemLayout, displayHeights } from "./system/layout";
import { findSystemLesson } from "./system/lessons";
import { createSystemStory } from "./system/system";
import { SystemPicture } from "./system/system-picture";
import { createLayout } from "./stage/layout";
import type { Row } from "./stage/scene";
import { SceneView } from "./stage/scene-view";
import { trackBlocks } from "./stage/track";
import { sortAlgorithms, type SortSlug } from "./sorting/algorithms";
import { loadSortContent } from "./sorting/content";
import { toScenes as toSortScenes } from "./sorting/scenes";
import { createTourLayout } from "./tour/layout";
import { isTour, loadTour } from "./tour/lessons";
import { TourPicture } from "./tour/tour-picture";
import { exampleOf, trace } from "./trace/lesson";
import { findTraceLesson, isTraceLesson } from "./trace/find-lesson";

const WIDTH = 300;
const SYSTEM_WIDTH = 400;
const JS_WIDTH = 460;
const TOUR_WIDTH = 340;
const CARD_SHAPE = 1.9; // width by height
const HEIGHT = 162;

const ownRows: Record<string, Row[]> = {
  "binary-search": [{ cells: [2, 5, 8, 12, 16, 23, 38, 56], active: [5], range: [4, 7] }],
  "linked-list": [{ look: "nodes", cells: [3, 8, 5, "null"], links: [1, 2, 3], active: [1] }],
  stack: [{ look: "stack", cells: [4, 9, 2, 7], active: [3] }],
  queue: [{ cells: [4, 9, 2, 7], active: [0] }],
};

function traceSteps(slug: string) {
  const lesson = findTraceLesson(slug);
  return trace(lesson, exampleOf(lesson)).steps;
}

function sortScenes(slug: SortSlug) {
  const { code, example, tryExample = example } = loadSortContent(slug);
  return toSortScenes(sortAlgorithms[slug].createSteps(tryExample.values, code));
}

// One moment of a lesson, a little past its middle, where the most is going on.
function rowsFor(slug: string): Row[] {
  if (ownRows[slug]) return ownRows[slug];
  const steps = isTraceLesson(slug) ? traceSteps(slug) : sortScenes(slug as SortSlug);
  const busy = steps.filter(({ rows }) => rows.some(({ active, range }) => active?.length || range));
  const { rows } = busy[Math.floor(busy.length * 0.6)] ?? steps[Math.floor(steps.length / 2)];
  // Pegs only make sense together. Other lessons are clear from their first two rows.
  return rows.some(({ look }) => look === "pegs") ? rows : rows.filter(({ cells }) => cells.length > 0).slice(0, 2);
}

// A small still picture of a lesson, drawn by the same code as the lesson itself.
export function LessonPicture({ slug }: { slug: string }) {
  const system = findSystemLesson(slug);
  let picture;
  let height;

  if (system) {
    const { steps, chapters } = createSystemStory(system);
    const displays = displayHeights(steps);
    // Without the notes, which are too small to read here.
    const step = { ...steps[Math.floor(chapters[1].start + system.running.length * 0.6)], notes: {} };
    height = createSystemLayout(system, displays, SYSTEM_WIDTH).height;
    // Tall ones spread out, to fill the card.
    const width = Math.max(SYSTEM_WIDTH, height * CARD_SHAPE);
    picture = <SystemPicture {...system} width={width} displays={displays} step={step} />;
  } else if (isTour(slug)) {
    const { story, panels } = loadTour(slug);
    const index = Math.floor(story.chapters[1].start + (story.chapters[2].start - story.chapters[1].start) * 0.6);
    // Only the first picture, and no console, which would be too small to read.
    const [[name, config]] = Object.entries(panels);
    const first = { [name]: { ...config, title: undefined } };
    const steps = story.steps.map((step) => ({ ...step, prints: [], link: undefined }));
    const width = config.kind === "flow" ? SYSTEM_WIDTH : TOUR_WIDTH;
    height = createTourLayout(first, steps, width).height;
    picture = <TourPicture panels={first} steps={steps} index={index} width={width} />;
  } else if (isJsLesson(slug)) {
    const { steps, chapters } = loadJsLesson(slug).story;
    const index = Math.floor(chapters[1].start + (chapters[2].start - chapters[1].start) * 0.5);
    height = pictureHeight(steps, JS_WIDTH);
    picture = <JsPicture steps={steps} index={index} width={JS_WIDTH} />;
  } else {
    const scenes = [
      {
        bubble: "",
        rows: rowsFor(slug).map((row) => ({ ...row, title: undefined, pointers: undefined, hideIndexes: true })),
      },
    ];
    const layout = createLayout(scenes, WIDTH, false);
    height = layout.height;
    picture = (
      <SceneView layout={layout.at(0)} blocks={trackBlocks(scenes)[0]} stepKey={0} size={{ width: WIDTH, height }} />
    );
  }

  const largest = system ? 0.7 : isJsLesson(slug) ? 0.6 : isTour(slug) ? 0.8 : 0.93; // so the sides are not cut in a card of 290 px
  const scale = Math.min(largest, HEIGHT / height);
  return (
    <div aria-hidden="true" className="stage-floor still flex h-44 items-center justify-center overflow-clip">
      <div className="shrink-0" style={{ transform: `scale(${scale})` }}>
        {picture}
      </div>
    </div>
  );
}
