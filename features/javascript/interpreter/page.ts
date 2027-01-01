import type { PageBox } from "../step.ts";
import type { Machine } from "./machine.ts";
import { FunctionValue, ObjectValue } from "./values.ts";

// The small web page of an event lesson. Its elements have an id, and the program uses them by that name.

export type PageElement = { id: string; tag: string; text?: string; children?: PageElement[] };

export function createPage(machine: Machine, tree: PageElement) {
  const create = ({ id, tag, text, children = [] }: PageElement, parent?: ObjectValue): ObjectValue => {
    const element = createElement(machine, tag);
    element.values.set("id", id);
    if (text) element.values.set("textContent", text);
    element.name = id;
    if (parent) append(parent, element);
    machine.globals.set(id, element);
    children.forEach((child) => create(child, element));
    return element;
  };
  const root = create(tree);
  machine.page = () => draw(root);
}

export function createElement(machine: Machine, tag: string) {
  const element = new ObjectValue(machine.newId("element"), "element");
  element.values.set("tagName", tag.toUpperCase());
  element.title = tag;
  return element;
}

const childrenOf = new WeakMap<ObjectValue, ObjectValue[]>();

export function append(parent: ObjectValue, child: ObjectValue) {
  child.parent = parent;
  childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), child]);
}

let looks = new Map<ObjectValue, "active" | "passed">();

function draw(element: ObjectValue): PageBox {
  const text = element.values.get("textContent");
  return {
    id: element.id,
    name: element.name,
    tag: element.title!,
    text: text === undefined ? undefined : String(text),
    listeners: element.listeners.length,
    look: looks.get(element),
    children: (childrenOf.get(element) ?? []).map(draw),
  };
}

export const nameOf = (element: ObjectValue) => element.name ?? String(element.values.get("textContent") ?? element.title);

type CallBack = (run: FunctionValue, event: ObjectValue, self: ObjectValue) => void;

// A click: down to the element for those who asked for it, and then up again.
export function click(machine: Machine, target: ObjectValue, line: number, callBack: CallBack) {
  const event = new ObjectValue(machine.newId("object"), "event");
  event.values.set("target", target).set("type", "click").set("stopped", false);
  const path: ObjectValue[] = [];
  for (let element: ObjectValue | undefined = target; element; element = element.parent) path.push(element);
  looks = new Map([[target, "active"]]);
  machine.record("page", line, `Click on ${nameOf(target)}`, "The browser makes an event. Its target is the element that was clicked.", { active: target.id });

  const visit = (element: ObjectValue, capture: boolean) => {
    const listeners = element.listeners.filter((listener) => listener.capture === capture);
    event.values.set("currentTarget", element);
    for (const [other, look] of looks) if (look === "active") looks.set(other, "passed");
    looks.set(element, "active");
    const first = listeners[0]?.run;
    const reason = listeners.length === 0 ? "Nobody listens here, so nothing runs." : listeners.length === 1 ? "It has a listener, so that function runs." : `It has ${listeners.length} listeners. They run in the order they were added.`;
    machine.record("page", first?.node ? machine.lineOf(first.node) : 0, capture ? `On the way down: ${nameOf(element)}` : `The event is at ${nameOf(element)}`, reason, { active: element.id });
    for (const { run } of listeners) callBack(run, event, element);
    return event.values.get("stopped") === true;
  };
  const goesDown = path.some(({ listeners }) => listeners.some(({ capture }) => capture));
  const stops = (goesDown && path.toReversed().some((element) => visit(element, true))) || path.some((element) => visit(element, false));
  looks = new Map();
  if (!stops) machine.record("page", 0, "The event is at the top", "There is no parent any more, so the event ends here.");
}
