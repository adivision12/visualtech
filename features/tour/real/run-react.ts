import { readFileSync } from "node:fs";
import * as module from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import typescript from "typescript";
import { readLine, type ScreenLine } from "../panels.ts";
import type { Frame } from "../tour.ts";
import { dispatch, FakeDocument, FakeElement, FakeFormData, FakeText, type FakeNode } from "./fake-dom.ts";

// Runs the program of a React lesson with the real React, and does what the person does in the
// lesson. What it prints and what is on the page must be what the lesson shows.

const STEP = 40; // ms of the program for each look at the page. The test waits 4 real ms in this time

// The timers of the program follow a clock that we count ourselves. So a busy computer changes nothing.
type Timer = { at: number; call: () => void; every?: number };
class Clock {
  now = 0;
  private timers = new Map<number, Timer>();
  private last = 1e9; // so no number is one of a real timer

  start = (call: (...rest: unknown[]) => void, time = 0, rest: unknown[] = [], isInterval = false) => {
    this.timers.set(++this.last, { at: this.now + Math.max(time, 1), call: () => call(...rest), every: isInterval ? Math.max(time, 1) : undefined });
    return this.last;
  };
  stop = (id: unknown) => this.timers.delete(id as number);

  // One timer after the other, and the page can draw in between.
  async go(time: number, pause: () => Promise<void>) {
    const end = this.now + time;
    for (;;) {
      const [id, timer] = [...this.timers].filter(([, { at }]) => at <= end).sort(([a, one], [b, two]) => one.at - two.at || a - b)[0] ?? [];
      if (!id || !timer) break;
      this.now = timer.at;
      if (timer.every) timer.at += timer.every;
      else this.timers.delete(id);
      timer.call();
      await pause();
    }
    this.now = end;
  }
}

type Load = (url: string, context: object) => object;
type Hooks = { registerHooks: (hooks: { load: (url: string, context: object, nextLoad: Load) => object }) => void };

// The types of Node here are older than this function.
(module as unknown as Hooks).registerHooks({
  load(url, context, nextLoad) {
    if (!/\.jsx(\?|$)/.test(url)) return nextLoad(url, context);
    const source = readFileSync(fileURLToPath(url.split("?")[0]), "utf8");
    const { outputText } = typescript.transpileModule(source, {
      compilerOptions: { jsx: typescript.JsxEmit.ReactJSX, module: typescript.ModuleKind.ESNext, target: typescript.ScriptTarget.ESNext },
      fileName: "app.tsx",
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

const document = new FakeDocument();
const { setTimeout: realTimeout, setInterval: realInterval, clearTimeout: realStop, clearInterval: realStopInterval } = globalThis;
let report: (error: unknown) => void = () => {};
const page = {
  document,
  window: globalThis,
  self: globalThis,
  HTMLElement: FakeElement,
  HTMLIFrameElement: class {},
  Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
  FormData: FakeFormData,
  addEventListener: () => {},
  removeEventListener: () => {},
  getSelection: () => null,
  reportError: (error: unknown) => report(error), // React calls it for an error that nobody catches, such as one in a click
  IS_REACT_ACT_ENVIRONMENT: false,
};
for (const [name, value] of Object.entries(page)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
document.defaultView = globalThis;

export type Part = { prints: string[]; screens: ScreenLine[][] };
export type ReactRun = { parts: Part[]; problems: string[] };

// Each part is what happens after the page opens, or after one thing the person does.
export async function runReact(file: string, frames: Frame[]): Promise<ReactRun> {
  const { createRoot } = await import("react-dom/client");
  const { createElement } = await import("react");
  const { default: App } = await import(`${resolve(file)}?${Math.random()}`);
  const box = document.createElement("div");
  document.body.appendChild(box);
  const parts: Part[] = [];
  const problems: string[] = [];
  const look = () => {
    const screen = readPage(box);
    const { screens } = parts.at(-1)!;
    const last = screens.at(-1) ?? parts.slice(0, -1).findLast(({ screens }) => screens.length)?.screens.at(-1) ?? [];
    if (JSON.stringify(screen) !== JSON.stringify(last)) screens.push(screen);
  };
  const settle = async () => {
    for (let i = 0; i < 12; i++) {
      await new Promise(setImmediate);
      look();
    }
  };
  const { log, error, warn } = console;
  console.log = (...values) => void parts.at(-1)!.prints.push(values.map(String).join(" "));
  report = (error) => void parts.at(-1)!.prints.push(String(error)); // like the console of a browser
  console.error = console.warn = (...values) => void problems.push(values.map(String).join(" ").split("\n")[0]);
  const clock = new Clock();
  Object.assign(globalThis, {
    setTimeout: (call: () => void, time?: number, ...rest: unknown[]) => clock.start(call, time, rest),
    setInterval: (call: () => void, time?: number, ...rest: unknown[]) => clock.start(call, time, rest, true),
    clearTimeout: clock.stop,
    clearInterval: clock.stop,
  });
  const draw = async () => {
    for (let i = 0; i < 3; i++) await new Promise(setImmediate);
    look();
  };

  const root = createRoot(box as unknown as Element, {
    onUncaughtError: (error) => void problems.push(String(error)),
    onCaughtError: () => {},
  });
  try {
    parts.push({ prints: [], screens: [] });
    root.render(createElement(App));
    await settle();
    for (const [title, , change = {}] of frames) {
      const { click, type, wait } = change;
      if (!click && !type && !wait) continue;
      parts.push({ prints: [], screens: [] });
      if (click) press(find(box, title, click));
      if (type) write(find(box, title, type[0], "INPUT"), type[1]);
      for (let passed = 0; passed < (wait ?? 0); passed += STEP) {
        await sleep(4); // React has timers of its own, and they are real
        await clock.go(STEP, draw);
        look();
      }
      await settle();
    }
  } finally {
    Object.assign(console, { log, error, warn });
    root.unmount();
    await new Promise(setImmediate);
    Object.assign(globalThis, { setTimeout: realTimeout, setInterval: realInterval, clearTimeout: realStop, clearInterval: realStopInterval });
    document.body.removeChild(box);
  }
  return { parts, problems };
}

function find(box: FakeElement, title: string, text: string, tag?: string) {
  const isIt = (element: FakeElement) => {
    if (tag) return element.tagName === tag && [element.value, element.attributes.placeholder, element.attributes["aria-label"]].some((name) => name?.includes(text));
    return ["BUTTON", "A", "LABEL"].includes(element.tagName) && element.textContent.trim() === text;
  };
  const found = box.all().find(isIt);
  if (!found) throw new Error(`${title}: there is no "${text}" on the page`);
  return found;
}

function press(element: FakeElement) {
  const field = element.tagName === "LABEL" ? element.all().find(({ tagName }) => tagName === "INPUT")! : element;
  if (field.attributes.disabled !== undefined) return;
  if (field.type === "checkbox") setProperty(field, "checked", !field.checked);
  const click = dispatch(field, "click");
  if (click.defaultPrevented || field.tagName !== "BUTTON" || field.type !== "submit") return;
  let form: FakeNode | null = field;
  while (form && form.nodeName !== "FORM") form = form.parentNode;
  if (form) dispatch(form, "submit", { submitter: field });
}

function write(element: FakeElement, text: string) {
  setProperty(element, "value", text);
  dispatch(element, "input");
}

// Past React, which would otherwise think that it made the change itself.
function setProperty(element: FakeElement, name: "value" | "checked", value: unknown) {
  Object.getOwnPropertyDescriptor(FakeElement.prototype, name)!.set!.call(element, value);
}

// ---- The page, written like the screens of the lessons

export function readPage(box: FakeElement): ScreenLine[] {
  return box.childNodes.flatMap(readNode);
}

const inlineTags = ["SPAN", "B", "STRONG", "EM", "I", "SMALL", "CODE"];

function readNode(node: FakeNode): ScreenLine[] {
  if (node instanceof FakeText) return node.nodeType === 3 && node.data.trim() ? [node.data.trim()] : [];
  if (!(node instanceof FakeElement) || node.style.display === "none" || node.hasAttribute("hidden")) return [];
  const text = node.textContent.trim();
  const inside = () => node.childNodes.flatMap(readNode);
  if (/^H\d$/.test(node.tagName)) return [`# ${text}`];
  if (node.tagName === "BUTTON") return [`[${text}]`];
  if (node.tagName === "INPUT") return [node.type === "checkbox" ? `[${node.checked ? "x" : " "}] ${node.attributes["aria-label"] ?? ""}` : `(${node.value || node.attributes.placeholder || ""})`];
  if (node.tagName === "A") return [`@ ${text}`];
  if (node.tagName === "IMG") return [`% ${node.attributes.alt ?? ""}`];
  if (node.attributes.role === "alert") return [`! ${text}`];
  if (node.attributes.class === "loading") return [`~ ${text}`];
  if (node.tagName === "LABEL") {
    const field = node.all().find(({ tagName }) => tagName === "INPUT");
    if (field?.type === "checkbox") return [`[${field.checked ? "x" : " "}] ${text}`];
    return [row(inside())];
  }
  const isPlain = node.all().every(({ tagName }) => inlineTags.includes(tagName));
  if (node.tagName === "LI") return isPlain ? [`- ${text}`] : [row(asItem(inside()))];
  if (node.attributes.class === "row") return [row(inside())];
  if (node.tagName === "P" || inlineTags.includes(node.tagName)) return isPlain ? (text ? [text] : []) : inside();
  return inside();
}

// The first text of a list item has its dot.
const asItem = ([first, ...rest]: ScreenLine[]): ScreenLine[] => (typeof first === "string" && readLine(first).kind === "text" ? [`- ${first}`, ...rest] : [first, ...rest]);
const row = (lines: ScreenLine[]): ScreenLine => (lines.length === 1 ? lines[0] : lines.flat());
