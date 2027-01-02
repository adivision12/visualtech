// A very small browser page, just big enough for React to run in Node. The tests use it to run
// the React lessons for real, without another package.

type Listener = { type: string; call: (event: FakeEvent) => void; capture: boolean };
export type FakeEvent = { type: string; target: FakeNode; [name: string]: unknown };

const HTML = "http://www.w3.org/1999/xhtml";

export class FakeNode {
  nodeType: number;
  nodeName: string;
  ownerDocument: FakeDocument | null;
  childNodes: FakeNode[] = [];
  parentNode: FakeNode | null = null;
  listeners: Listener[] = [];
  constructor(nodeType: number, nodeName: string, ownerDocument: FakeDocument | null) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.ownerDocument = ownerDocument;
  }
  get firstChild(): FakeNode | null {
    return this.childNodes[0] ?? null;
  }
  get lastChild(): FakeNode | null {
    return this.childNodes.at(-1) ?? null;
  }
  get nextSibling(): FakeNode | null {
    return this.parentNode?.childNodes[this.parentNode.childNodes.indexOf(this) + 1] ?? null;
  }
  get parentElement() {
    return this.parentNode;
  }
  appendChild(node: FakeNode) {
    return this.insertBefore(node, null);
  }
  insertBefore(node: FakeNode, before: FakeNode | null) {
    node.parentNode?.removeChild(node);
    const at = before ? this.childNodes.indexOf(before) : this.childNodes.length;
    this.childNodes.splice(at, 0, node);
    node.parentNode = this;
    return node;
  }
  removeChild(node: FakeNode) {
    this.childNodes.splice(this.childNodes.indexOf(node), 1);
    node.parentNode = null;
    return node;
  }
  contains(node: FakeNode | null): boolean {
    return !!node && (node === this || this.contains(node.parentNode));
  }
  get textContent(): string {
    return this.childNodes.map(({ textContent }) => textContent).join("");
  }
  set textContent(text: string) {
    for (const child of [...this.childNodes]) this.removeChild(child);
    if (text) this.appendChild(new FakeText(text, this.ownerDocument!));
  }
  addEventListener(type: string, call: Listener["call"], options?: boolean | { capture?: boolean }) {
    this.listeners.push({ type, call, capture: typeof options === "object" ? !!options.capture : !!options });
  }
  removeEventListener(type: string, call: Listener["call"]) {
    this.listeners = this.listeners.filter((other) => other.type !== type || other.call !== call);
  }
  getRootNode(): FakeNode {
    return this.parentNode?.getRootNode() ?? this;
  }
}

export class FakeText extends FakeNode {
  nodeValue: string;
  constructor(text: string, document: FakeDocument) {
    super(3, "#text", document);
    this.nodeValue = text;
  }
  get data() {
    return this.nodeValue;
  }
  set data(text: string) {
    this.nodeValue = text;
  }
  get textContent() {
    return this.nodeValue;
  }
  set textContent(text: string) {
    this.nodeValue = text;
  }
}

export class FakeElement extends FakeNode {
  tagName: string;
  namespaceURI: string;
  attributes: Record<string, string> = {};
  style: Record<string, unknown> & { setProperty: (name: string, value: string) => void };
  #value = "";
  #checked = false;
  focused = 0;
  constructor(tag: string, document: FakeDocument, namespace = HTML) {
    super(1, tag.toUpperCase(), document);
    this.tagName = this.nodeName;
    this.namespaceURI = namespace;
    const style: Record<string, unknown> = {};
    this.style = Object.assign(style, { setProperty: (name: string, value: string) => void (style[name] = value) });
  }
  get type() {
    return this.attributes.type ?? (this.tagName === "BUTTON" ? "submit" : "text");
  }
  set type(type: string) {
    this.attributes.type = type;
  }
  // React watches these two, so they have to be on the class and not on the element.
  get value() {
    return this.#value;
  }
  set value(value: string) {
    this.#value = String(value);
  }
  get checked() {
    return this.#checked;
  }
  set checked(checked: boolean) {
    this.#checked = checked;
  }
  get defaultValue() {
    return this.attributes.value ?? "";
  }
  set defaultValue(value: string) {
    this.attributes.value = value;
    if (!this.#value) this.#value = value;
  }
  // React writes the name of a field here, and the form reads it from the attribute.
  get name() {
    return this.attributes.name ?? "";
  }
  set name(name: string) {
    this.attributes.name = name;
  }
  get className() {
    return this.attributes.class ?? "";
  }
  set className(name: string) {
    this.attributes.class = name;
  }
  setAttribute(name: string, value: unknown) {
    this.attributes[name] = String(value);
  }
  setAttributeNS(_: string, name: string, value: unknown) {
    this.setAttribute(name, value);
  }
  removeAttribute(name: string) {
    delete this.attributes[name];
  }
  getAttribute(name: string) {
    return this.attributes[name] ?? null;
  }
  hasAttribute(name: string) {
    return name in this.attributes;
  }
  focus() {
    this.focused++;
    this.ownerDocument!.activeElement = this;
  }
  blur() {
    this.ownerDocument!.activeElement = this.ownerDocument!.body;
  }
  select() {}
  scrollIntoView() {}
  reset() {
    for (const field of this.all()) if (field.tagName === "INPUT") field.value = field.defaultValue;
  }
  getBoundingClientRect() {
    return { x: 0, y: 0, width: 200, height: 40, top: 0, left: 0, right: 200, bottom: 40 };
  }
  all(): FakeElement[] {
    return this.childNodes.flatMap((child) => (child instanceof FakeElement ? [child, ...child.all()] : []));
  }
}

export class FakeDocument extends FakeNode {
  documentElement: FakeElement;
  head: FakeElement;
  body: FakeElement;
  activeElement: FakeElement;
  defaultView: unknown;
  title = "";
  visibilityState = "visible";
  oninput = null; // React looks here to see whether the browser has this event
  constructor() {
    super(9, "#document", null);
    this.documentElement = this.appendChild(new FakeElement("html", this)) as FakeElement;
    this.head = this.documentElement.appendChild(new FakeElement("head", this)) as FakeElement;
    this.body = this.documentElement.appendChild(new FakeElement("body", this)) as FakeElement;
    this.activeElement = this.body;
  }
  createElement(tag: string) {
    return new FakeElement(tag, this);
  }
  createElementNS(namespace: string, tag: string) {
    return new FakeElement(tag, this, namespace);
  }
  createTextNode(text: string) {
    return new FakeText(text, this);
  }
  createComment(text: string) {
    const node = new FakeText(text, this);
    node.nodeType = 8;
    return node;
  }
}

// Goes down to the target and back up, like in a browser.
export function dispatch(target: FakeNode, type: string, more: Record<string, unknown> = {}) {
  let isStopped = false;
  const event: FakeEvent = {
    type,
    target,
    srcElement: target,
    bubbles: true,
    cancelable: true,
    button: 0,
    detail: 1,
    timeStamp: performance.now(),
    defaultPrevented: false,
    preventDefault: () => void (event.defaultPrevented = true),
    stopPropagation: () => void (isStopped = true),
    ...more,
  };
  const path: FakeNode[] = [];
  for (let node: FakeNode | null = target; node; node = node.parentNode) path.push(node);
  const call = (node: FakeNode, capture: boolean) => {
    if (isStopped) return;
    event.currentTarget = node;
    for (const listener of [...node.listeners]) if (listener.type === type && listener.capture === capture) listener.call.call(node, event);
  };
  const window = globalThis as unknown as { event?: FakeEvent };
  window.event = event;
  for (const node of path.toReversed()) call(node, true);
  for (const node of path) call(node, false);
  window.event = undefined;
  return event;
}

// What a form sends.
export class FakeFormData {
  #entries: [string, string][] = [];
  constructor(form?: FakeElement) {
    for (const field of form?.all() ?? []) if (field.tagName === "INPUT" && field.attributes.name) this.append(field.attributes.name, field.value);
  }
  append(name: string, value: string) {
    this.#entries.push([name, value]);
  }
  get(name: string) {
    return this.#entries.find(([other]) => other === name)?.[1] ?? null;
  }
  entries() {
    return this.#entries.values();
  }
  [Symbol.iterator]() {
    return this.entries();
  }
}
