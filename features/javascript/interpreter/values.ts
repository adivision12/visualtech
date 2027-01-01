import type { AnyNode, Pattern, PropertyDefinition } from "acorn";

// What a program can hold while the interpreter runs it.

export type Value = string | number | boolean | null | undefined | ObjectValue | FunctionValue | PromiseValue | PausedValue;

export type FunctionNode = AnyNode & {
  params: Pattern[];
  body: AnyNode;
  async: boolean;
  generator: boolean;
  type: "FunctionDeclaration" | "FunctionExpression" | "ArrowFunctionExpression";
};

// A name that exists but cannot be read yet, because its `let` or `const` has not run.
export const notReady = Symbol("not ready");

// The names of the program, of one call, or of one block.
export class Names {
  readonly values = new Map<string, Value | typeof notReady>();
  readonly shown = new Set<string>(); // names whose line has run
  readonly constants = new Set<string>();
  isBlock = false; // part of a call, such as one round of a loop
  readonly id: string;
  readonly title: string;
  readonly parent?: Names;
  readonly self: Value; // what `this` is here
  readonly home?: ObjectValue; // where the running method was found, for `super`
  constructor(id: string, title: string, parent?: Names, self?: Value, home?: ObjectValue) {
    this.id = id;
    this.title = title;
    this.parent = parent;
    this.self = self;
    this.home = home;
  }
  find(name: string): Names | undefined {
    return this.values.has(name) ? this : this.parent?.find(name);
  }
}

export class ObjectValue {
  readonly values = new Map<string, Value>();
  readonly id: string;
  readonly kind: "object" | "array" | "error" | "element" | "event";
  prototype?: ObjectValue;
  isFrozen = false;
  title?: string; // such as User.prototype
  name?: string; // the first name that held it
  maker?: FunctionValue; // for a prototype: its class
  listeners: { run: FunctionValue; capture: boolean }[] = []; // for elements
  parent?: ObjectValue;
  constructor(id: string, kind: ObjectValue["kind"] = "object", prototype?: ObjectValue) {
    this.id = id;
    this.kind = kind;
    this.prototype = prototype;
  }
  get items() {
    return [...this.values.values()];
  }
  // Where a name is found: here, or further up.
  owner(key: string): ObjectValue | undefined {
    return this.values.has(key) ? this : this.prototype?.owner(key);
  }
}

export type Native = (self: Value, args: Value[], node: AnyNode) => Generator<Pause, Value, Value>;

export class FunctionValue {
  readonly id: string;
  readonly title: string;
  readonly node?: FunctionNode; // none for what the browser gives
  readonly names?: Names; // where it was made
  readonly native?: Native;
  prototype?: ObjectValue; // what `new` gives to each object
  bound?: { self: Value; run: FunctionValue; given: Value[] };
  isClass = false;
  base?: FunctionValue; // for a class that extends another
  home?: ObjectValue; // the object a method belongs to
  maker?: ClassParts; // for a class
  settles?: "done" | "failed"; // what it does to a promise
  name?: string;
  constructor(id: string, title: string, from: { node: FunctionNode; names: Names } | { native: Native }) {
    this.id = id;
    this.title = title;
    if ("native" in from) this.native = from.native;
    else {
      this.node = from.node;
      this.names = from.names;
    }
  }
  get isArrow() {
    return this.node?.type === "ArrowFunctionExpression";
  }
}

export type ClassParts = { build?: FunctionNode; fields: PropertyDefinition[]; names: Names };

// What happens when a promise is settled.
export type Reaction = {
  item?: { id: string; label: string }; // none for work nobody sees
  name: string;
  line: number;
  holds?: FunctionValue;
  run: (state: "done" | "failed", value: Value) => void;
};

export class PromiseValue {
  state: "waiting" | "done" | "failed" = "waiting";
  value: Value = undefined;
  isLocked = false; // it already follows another promise
  reactions: Reaction[] = [];
  isHandled = false; // somebody listens, so an error is not lost
  name = "the promise";
}

// A generator: a call that stops at each `yield`.
export class PausedValue {
  readonly item: { id: string; label: string };
  readonly next: (sent?: Value) => Value;
  isDone = false;
  name?: string;
  constructor(item: { id: string; label: string }, next: (sent?: Value) => Value) {
    this.item = item;
    this.next = next;
  }
}

export type Pause = { kind: "await" | "yield"; value: Value; line: number };

// An error inside the program, on its way to a catch.
export class Thrown extends Error {
  readonly value: Value;
  constructor(value: Value) {
    super(format(value));
    this.value = value;
  }
}

export function format(value: Value, quoted = false): string {
  if (value instanceof FunctionValue) return "a function";
  if (value instanceof PromiseValue) return "a promise";
  if (value instanceof PausedValue) return "a generator";
  if (value instanceof ObjectValue) return value.kind === "array" ? "an array" : value.kind === "error" ? String(value.values.get("name")) : "an object";
  return quoted && typeof value === "string" ? `"${value}"` : String(value);
}

// ---- Questions about the code of a function

// Every node inside, without going into other functions when `own` is set.
export function* inside(node: AnyNode, own = false): Generator<AnyNode> {
  yield node;
  for (const value of Object.values(node)) {
    for (const child of Array.isArray(value) ? value : [value]) {
      if (typeof child?.type !== "string") continue;
      if (own && /Function|Class/.test(child.type)) continue;
      yield* inside(child, own);
    }
  }
}

export function namesIn(pattern: Pattern | AnyNode): string[] {
  switch (pattern.type) {
    case "Identifier":
      return [pattern.name];
    case "ObjectPattern":
      return pattern.properties.flatMap((property) => namesIn(property.type === "RestElement" ? property.argument : property.value));
    case "ArrayPattern":
      return pattern.elements.flatMap((element) => (element ? namesIn(element) : []));
    case "AssignmentPattern":
      return namesIn(pattern.left);
    case "RestElement":
      return namesIn(pattern.argument);
    default:
      return [];
  }
}

export const usesThis = ({ node }: FunctionValue) => !!node && [...inside(node.body, true)].some(({ type }) => type === "ThisExpression" || type === "Super");

export const hasOwnNames = ({ node }: FunctionValue) =>
  !!node && (node.params.length > 0 || [...inside(node.body, true)].some(({ type }) => type === "VariableDeclarator"));

const builtIn = new Set(["console", "setTimeout", "clearTimeout", "Promise", "Object", "Error", "structuredClone", "document", "undefined", "Array", "Math", "String", "Number"]);

// The names from outside that a function uses.
export function outerNames({ node }: FunctionValue): string[] {
  if (!node) return [];
  const own = new Set(node.params.flatMap(namesIn));
  const keys = new Set<AnyNode>();
  for (const part of inside(node)) {
    if (part.type === "VariableDeclarator") namesIn(part.id).forEach((name) => own.add(name));
    if ((part.type === "FunctionDeclaration" || part.type === "ClassDeclaration") && part.id && part !== node) own.add(part.id.name);
    if (/Function/.test(part.type)) (part as FunctionNode).params.flatMap(namesIn).forEach((name) => own.add(name));
    if (part.type === "MemberExpression" && !part.computed) keys.add(part.property);
    if (part.type === "Property" && !part.shorthand) keys.add(part.key);
    if (part.type === "CatchClause" && part.param) namesIn(part.param).forEach((name) => own.add(name));
  }
  const used = new Set<string>();
  for (const part of inside(node.body)) if (part.type === "Identifier" && !keys.has(part)) used.add(part.name);
  return [...used].filter((name) => !own.has(name) && !builtIn.has(name));
}
