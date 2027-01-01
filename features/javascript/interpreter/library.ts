import type { AnyNode, CallExpression } from "acorn";
import type { Machine } from "./machine.ts";
import { together, toPromise, settle, failed } from "./promises.ts";
import { append, createElement } from "./page.ts";
import { format, FunctionValue, ObjectValue, PromiseValue, type Pause, type Value } from "./values.ts";

// What the language brings along: arrays, strings, objects, and the helpers of promises.

export type Run = (run: FunctionValue, args: Value[], self?: Value) => Generator<Pause, Value, Value>;

export function toArray(machine: Machine, items: Value[]) {
  const array = new ObjectValue(machine.newId("object"), "array");
  items.forEach((item, i) => array.values.set(String(i), item));
  return array;
}

const fill = (array: ObjectValue, items: Value[]) => {
  array.values.clear();
  items.forEach((item, i) => array.values.set(String(i), item));
};
const touch = (array: ObjectValue, i: number): { touched: [string, string] } => ({ touched: [array.id, String(i)] });
const isFunction = (value: Value): value is FunctionValue => value instanceof FunctionValue;
const listOf = (array: ObjectValue) => `[${array.items.map((item) => format(item, true)).join(", ")}]`;
const plain = (value: Value) => value as string | number;

// Runs a callback without steps of its own. What it gives is part of the next step.
function* quietly(machine: Machine, work: Generator<Pause, Value, Value>) {
  machine.quiet++;
  const value = yield* work;
  machine.quiet--;
  return value;
}

const firstParam = (run: FunctionValue, at = 0) => {
  const param = run.node?.params[at];
  return param?.type === "Identifier" ? param.name : undefined;
};
const ruleOf = (machine: Machine, run: FunctionValue) => (run.node && run.node.body.type !== "BlockStatement" ? machine.textOf(run.node.body) : "The function");

export function* callArray(machine: Machine, array: ObjectValue, key: string, args: Value[], node: CallExpression, run: Run): Generator<Pause, Value, Value> {
  const line = machine.lineOf(node);
  const name = array.name ?? "the array";
  const { items } = array;
  const change = (result: string, reason: string, at = -1) => machine.record("name", line, result, reason, at < 0 ? {} : touch(array, at));
  const callback = args[0];
  const eachOf = (item: Value) => (isFunction(callback) && firstParam(callback) ? `${firstParam(callback)} is ${format(item, true)}` : `The item is ${format(item, true)}`);
  switch (key) {
    case "push":
      args.forEach((item) => array.values.set(String(array.values.size), item));
      change(`${name} is now longer`, "push changes the array itself. No new array is made.", items.length);
      return array.values.size;
    case "pop": {
      fill(array, items.slice(0, -1));
      change(`${name} is now shorter`, "pop takes the last item out of the array itself.");
      return items.at(-1);
    }
    case "reverse":
      fill(array, items.toReversed());
      change(`${name} is now ${listOf(array)}`, "reverse changes the array itself. It makes no new one.");
      return array;
    case "map":
    case "filter": {
      if (!isFunction(callback)) return machine.refuse(node);
      const result = toArray(machine, []);
      result.title = "new array";
      machine.extra.push(result);
      const rule = ruleOf(machine, callback);
      for (const [i, item] of items.entries()) {
        const value = yield* quietly(machine, run(callback, [item, i]));
        const isKept = key === "map" || Boolean(value);
        if (isKept) result.values.set(String(result.values.size), key === "map" ? value : item);
        const gives = `${eachOf(item)}, and ${rule} gives ${format(value, true)}.`;
        const title = key === "map" ? `${format(item, true)} becomes ${format(value, true)}` : `${format(item, true)} ${isKept ? "goes in" : "stays out"}`;
        machine.record("name", machine.lineOf(callback.node ?? node), title, gives, { touched: isKept ? [result.id, String(result.values.size - 1)] : [array.id, String(i)] });
      }
      machine.extra.pop();
      return result;
    }
    case "reduce": {
      if (!isFunction(callback)) return machine.refuse(node);
      const word = firstParam(callback) ?? "the result";
      const rule = ruleOf(machine, callback);
      if (args.length < 2 && items.length === 0) return machine.throwError("TypeError", "Reduce of empty array with no initial value");
      let sum = args.length > 1 ? args[1] : items[0];
      const from = args.length > 1 ? 0 : 1;
      machine.record("name", line, `${word} starts as ${format(sum, true)}`, from ? "There is no start value, so the first item is the start." : "This is the start value, after the function.", from ? touch(array, 0) : {});
      for (const [i, item] of items.entries()) {
        if (i < from) continue;
        const before = sum;
        sum = yield* quietly(machine, run(callback, [sum, item, i]));
        machine.record("name", machine.lineOf(callback.node ?? node), `${word} is now ${format(sum, true)}`, `${word} was ${format(before, true)} and ${firstParam(callback, 1)} is ${format(item, true)}. ${rule} gives ${format(sum, true)}.`, touch(array, i));
      }
      return sum;
    }
    case "forEach":
      if (!isFunction(callback)) return machine.refuse(node);
      for (const [i, item] of items.entries()) yield* run(callback, [item, i]);
      return undefined;
    case "find":
    case "some":
    case "every": {
      if (!isFunction(callback)) return machine.refuse(node);
      const rule = ruleOf(machine, callback);
      for (const [i, item] of items.entries()) {
        const isMatch = Boolean(yield* quietly(machine, run(callback, [item, i])));
        machine.record("name", line, `Look at ${format(item, true)}`, `${eachOf(item)}, and ${rule} gives ${isMatch}.`, touch(array, i));
        if (key === "find" ? isMatch : isMatch === (key === "some")) return key === "find" ? item : isMatch;
      }
      return key === "find" ? undefined : key === "every";
    }
    case "sort":
    case "toSorted": {
      const order = [...items];
      // A simple sort, because the callback is a generator here.
      for (let i = 1; i < order.length; i++) {
        for (let j = i; j > 0; j--) {
          const [a, b] = [order[j - 1], order[j]];
          const isAfter = isFunction(callback) ? Number(yield* quietly(machine, run(callback, [a, b]))) > 0 : String(a) > String(b);
          if (!isAfter) break;
          [order[j - 1], order[j]] = [b, a];
        }
      }
      const how = isFunction(callback) ? `${ruleOf(machine, callback)} decides who goes first.` : "Without a function, sort compares everything as text.";
      if (key === "toSorted") return toArray(machine, order);
      fill(array, order);
      change(`${name} is now ${listOf(array)}`, `${how} The array itself changes.`);
      return array;
    }
    case "slice":
      return toArray(machine, items.slice(...(args as number[])));
    case "concat":
      return toArray(machine, [...items, ...args.flatMap((arg) => (arg instanceof ObjectValue && arg.kind === "array" ? arg.items : [arg]))]);
    case "join":
      return items.map((item) => (item === undefined || item === null ? "" : format(item))).join(args.length ? String(args[0]) : ",");
    case "includes":
      return items.includes(args[0]);
    case "indexOf":
      return items.indexOf(args[0]);
    case "at":
      return items.at(args[0] as number);
    default:
      return machine.refuse(node);
  }
}

const textMethods = ["toUpperCase", "toLowerCase", "includes", "slice", "trim", "startsWith", "repeat", "at", "padStart", "toFixed"] as const;

export function callText(machine: Machine, text: string | number, key: string, args: Value[], node: AnyNode): Value {
  const method = textMethods.find((name) => name === key);
  if (!method) return machine.refuse(node);
  return (text as unknown as Record<string, (...args: Value[]) => Value>)[method](...args);
}

function copyDeep(machine: Machine, value: Value): Value {
  if (!(value instanceof ObjectValue)) return value;
  const copy = new ObjectValue(machine.newId("object"), value.kind);
  value.values.forEach((inner, key) => copy.values.set(key, copyDeep(machine, inner)));
  return copy;
}

// Functions that are called by their full name. `undefined` means that there is no such function.
export const builtIns: Record<string, (machine: Machine, args: Value[], node: AnyNode) => Value> = {
  structuredClone: (machine, [value]) => copyDeep(machine, value),
  String: (_, [value]) => format(value),
  Number: (_, [value]) => Number(value),
  Boolean: (_, [value]) => Boolean(value),
  "Math.max": (_, args) => Math.max(...(args as number[])),
  "Array.isArray": (_, [value]) => value instanceof ObjectValue && value.kind === "array",
  "Object.is": (_, [a, b]) => Object.is(a, b),
  "Object.keys": (machine, [value]) => toArray(machine, value instanceof ObjectValue ? [...value.values.keys()] : []),
  "Object.values": (machine, [value]) => toArray(machine, value instanceof ObjectValue ? value.items : []),
  "Object.hasOwn": (_, [value, key]) => value instanceof ObjectValue && value.values.has(String(key)),
  "Object.getPrototypeOf": (_, [value]) => (value instanceof ObjectValue ? (value.prototype ?? null) : undefined),
  "Object.create": (machine, [value]) => new ObjectValue(machine.newId("object"), "object", value instanceof ObjectValue ? value : undefined),
  "Object.freeze": (_, [value]) => {
    if (value instanceof ObjectValue) value.isFrozen = true;
    return value;
  },
  "Promise.resolve": (machine, [value]) => toPromise(machine, value),
  "Promise.reject": (machine, [value]) => {
    const promise = new PromiseValue();
    failed(machine, promise, value);
    return promise;
  },
  "document.createElement": (machine, [tag]) => createElement(machine, String(tag)),
  ...Object.fromEntries(
    ["all", "race", "any", "allSettled"].map((kind) => [
      `Promise.${kind}`,
      (machine: Machine, [list]: Value[], node: AnyNode) =>
        list instanceof ObjectValue ? together(machine, kind, list.items, (values) => toArray(machine, values)) : machine.refuse(node),
    ]),
  ),
};

// The two functions that `new Promise` gives to its program.
export function settlers(machine: Machine, promise: PromiseValue, resolve: (value: Value) => void) {
  const create = (title: string, settles: "done" | "failed", run: (value: Value) => void) => {
    const made = new FunctionValue(machine.newId("function"), title, {
      native: function* (_, [value]) {
        run(value);
        return undefined;
      },
    });
    made.settles = settles;
    return made;
  };
  return [create("done", "done", resolve), create("fail", "failed", (value) => failed(machine, promise, value))];
}

export function operate(machine: Machine, operator: string, a: Value, b: Value, node: AnyNode): Value {
  if (a instanceof ObjectValue && b instanceof FunctionValue && operator === "instanceof") {
    for (let some = a.prototype; some; some = some.prototype) if (some === b.prototype) return true;
    return false;
  }
  const isObject = (value: Value) => typeof value === "object" && value !== null;
  if (!/^[!=]==?$/.test(operator) && (isObject(a) || isObject(b))) return machine.refuse(node);
  const [x, y] = [plain(a), plain(b)];
  switch (operator) {
    case "+":
      return (x as number) + (y as number);
    case "-":
      return Number(x) - Number(y);
    case "*":
      return Number(x) * Number(y);
    case "/":
      return Number(x) / Number(y);
    case "%":
      return Number(x) % Number(y);
    case "**":
      return Number(x) ** Number(y);
    case "<":
      return x < y;
    case ">":
      return x > y;
    case "<=":
      return x <= y;
    case ">=":
      return x >= y;
    case "===":
      return a === b;
    case "!==":
      return a !== b;
    case "==":
      if (isObject(a) !== isObject(b) && a != null && b != null) return machine.refuse(node);
      return a == b;
    case "!=":
      if (isObject(a) !== isObject(b) && a != null && b != null) return machine.refuse(node);
      return a != b;
    default:
      return machine.refuse(node);
  }
}

export { append, settle };
