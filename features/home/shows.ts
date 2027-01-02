import { loadJsLesson } from "../javascript/lessons.ts";
import type { JsStep } from "../javascript/step.ts";
import { createBinarySearchSteps } from "../searching/binary-search.ts";
import { loadSearchContent } from "../searching/content.ts";
import { toScenes as toSearchScenes } from "../searching/scenes.ts";
import { sortAlgorithms } from "../sorting/algorithms.ts";
import { loadSortContent } from "../sorting/content.ts";
import { toScenes as toSortScenes } from "../sorting/scenes.ts";
import type { Scene } from "../stage/scene.ts";
import { displayHeights } from "../system/layout.ts";
import { findSystemLesson } from "../system/lessons.ts";
import { createSystemStory, type SystemLesson, type SystemStep } from "../system/system.ts";
import { loadTour } from "../tour/lessons.ts";
import type { PanelConfig } from "../tour/panels.ts";
import type { TourStep } from "../tour/tour.ts";
import { findTraceLesson } from "../trace/find-lesson.ts";
import { exampleOf, trace } from "../trace/lesson.ts";
import { toScenes as toTraceScenes } from "../trace/scenes.ts";

// A short piece of a real lesson that plays outside its page. `says` is the reason of each step.
export type Show = { slug: string; name: string; says: string[] } & (
  | { kind: "stage"; scenes: Scene[] }
  | { kind: "system"; lesson: Pick<SystemLesson, "parts" | "links" | "ring">; displays: Record<string, number>; steps: SystemStep[] }
  | { kind: "js"; steps: JsStep[] }
  | { kind: "tour"; panels: Record<string, PanelConfig>; steps: TourStep[] }
);

const reasons = (steps: { reason: string }[]) => steps.map(({ reason }) => reason);

const makers: Record<string, () => Show> = {
  "bubble-sort": () => {
    const steps = sortAlgorithms["bubble-sort"].createSteps([4, 7, 2, 9, 5], loadSortContent("bubble-sort").code);
    return { slug: "bubble-sort", name: "Bubble sort", kind: "stage", scenes: toSortScenes(steps), says: reasons(steps) };
  },
  "binary-search": () => {
    const { code, example } = loadSearchContent();
    const steps = createBinarySearchSteps(example.values, 23, code);
    return { slug: "binary-search", name: "Binary search", kind: "stage", scenes: toSearchScenes(example.values, 23, steps), says: reasons(steps) };
  },
  "valid-parentheses": () => {
    const lesson = findTraceLesson("valid-parentheses");
    const { steps } = trace(lesson, exampleOf(lesson));
    return { slug: "valid-parentheses", name: "Valid brackets", kind: "stage", scenes: toTraceScenes(steps), says: reasons(steps) };
  },
  "event-loop": () => jsShow("event-loop", "Event loop"),
  debounce: () => jsShow("debounce", "Debounce"),
  "values-and-references": () => jsShow("values-and-references", "References"),
  cdn: () => systemShow("cdn", "CDN"),
  caching: () => systemShow("caching", "Caching"),
  "message-queue": () => systemShow("message-queue", "Message queue"),
};

// The names on the buttons. They have to be short, because three stand beside each other on a phone.
const tourNames: Record<string, string> = {
  "use-state": "React state",
  "lists-and-keys": "Keys",
  "react-memo": "memo",
  "file-routing": "Routing",
  "server-components": "On the server",
  "streaming-pages": "Streaming",
  "node-event-loop": "Event loop",
  "first-server": "A server",
  streams: "Streams",
  narrowing: "Narrowing",
  generics: "Generics",
  "union-types": "Unions",
  "inner-join": "Join",
  "group-by": "Group by",
  "window-functions": "Windows",
  "from-html-to-pixels": "Pixels",
  "from-address-to-page": "An address",
  xss: "XSS",
};

function tourShow(slug: string): Show {
  const { panels, story } = loadTour(slug);
  const shown = story.steps.slice(story.chapters[1].start);
  return { slug, name: tourNames[slug], kind: "tour", panels, steps: shown, says: reasons(shown) };
}

function jsShow(slug: string, name: string): Show {
  const { steps, chapters } = loadJsLesson(slug).story;
  const shown = steps.slice(chapters[1].start);
  return { slug, name, kind: "js", steps: shown, says: reasons(shown) };
}

// Without the introduction, where the parts appear one by one.
function systemShow(slug: string, name: string): Show {
  const lesson = findSystemLesson(slug)!;
  const { steps, chapters } = createSystemStory(lesson);
  const { parts, links, ring } = lesson;
  const shown = steps.slice(chapters[1].start);
  return { slug, name, kind: "system", lesson: { parts, links, ring }, displays: displayHeights(steps), steps: shown, says: reasons(shown) };
}

// Server only. The browser gets finished steps, not the algorithms.
export const createShows = (slugs: string[]) => slugs.map((slug) => (slug in makers ? makers[slug]() : tourShow(slug)));

// Rather flat ones, so the whole panel is on the first screen of a laptop.
export const showsOf: Record<string, string[]> = {
  dsa: ["bubble-sort", "binary-search", "valid-parentheses"],
  javascript: ["event-loop", "debounce", "values-and-references"],
  react: ["use-state", "lists-and-keys", "react-memo"],
  nextjs: ["file-routing", "server-components", "streaming-pages"],
  nodejs: ["node-event-loop", "first-server", "streams"],
  typescript: ["narrowing", "union-types", "generics"],
  browser: ["from-html-to-pixels", "from-address-to-page", "xss"],
  sql: ["inner-join", "group-by", "window-functions"],
  "system-design": ["message-queue", "caching", "cdn"],
};
