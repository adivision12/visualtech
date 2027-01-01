import { parse, type AnyNode, type CallExpression, type Expression, type Pattern, type Program } from "acorn";
import { builtIns, callArray, callText, operate, settlers, toArray } from "./interpreter/library.ts";
import { capital, inWords, Machine, short, type Call, type Job, type Timer } from "./interpreter/machine.ts";
import { homeOf } from "./interpreter/memory.ts";
import { append, click, createPage, nameOf, type PageElement } from "./interpreter/page.ts";
import { attempt, failed, listen, printError, reportLost, resolve, settle, toPromise } from "./interpreter/promises.ts";
import {
  format, FunctionValue, hasOwnNames, inside, Names, namesIn, notReady, ObjectValue, PausedValue, PromiseValue, Thrown, usesThis,
  type ClassParts, type FunctionNode, type Pause, type Value,
} from "./interpreter/values.ts";
import type { Drawing, JsStep } from "./step.ts";

// Runs a small program and records each step: an interpreter for the part of JavaScript that
// the lessons use. Anything else throws, so the build finds it. The tests compare it with the
// real thing. Server only, so the browser receives steps and not the parser.
//
// Every part that can contain `await` or `yield` is a generator, so a call can stop in the middle.

type Work<T = Value> = Generator<Pause, T, Value>;
type Done = { kind: "return"; value: Value } | { kind: "break" | "continue" } | undefined;
type Options = { showsAll?: boolean; page?: PageElement };

const skipRest = Symbol("the rest of a?.b.c");

export function run(source: string, drawing: Drawing, { showsAll = false, page }: Options = {}): { start: JsStep; steps: JsStep[] } {
  const tree: Program = parse(source, { ecmaVersion: "latest", sourceType: "module", locations: true });
  const machine = new Machine(source, drawing, showsAll);
  const { program, main, textOf, lineOf, newId } = machine;
  const known = new Set([...inside(tree)].flatMap((node) => (node.type === "VariableDeclarator" ? namesIn(node.id) : [])));
  if (page) createPage(machine, page);

  // ---- Names

  // What a block knows before its first line runs.
  function hoist(names: Names, body: AnyNode[], isCall: boolean) {
    for (const node of body) {
      if (node.type === "FunctionDeclaration") {
        names.values.set(node.id!.name, makeFunction(node as FunctionNode, node.id!.name, names));
        names.shown.add(node.id!.name);
      } else if (node.type === "ClassDeclaration") names.values.set(node.id!.name, notReady);
      else if (node.type === "VariableDeclaration" && node.kind !== "var") node.declarations.flatMap(({ id }) => namesIn(id)).forEach((name) => names.values.set(name, notReady));
    }
    if (!isCall) return;
    for (const part of body.flatMap((node) => [...inside(node, true)])) {
      if (part.type !== "VariableDeclaration" || part.kind !== "var") continue;
      for (const name of part.declarations.flatMap(({ id }) => namesIn(id))) if (!names.values.has(name)) names.values.set(name, undefined);
    }
  }

  function setNew(names: Names, name: string, value: Value) {
    names.values.set(name, value);
    names.shown.add(name);
  }

  function findName(name: string): Names {
    const names = machine.here.find(name);
    if (names) return names;
    if (known.has(name)) return machine.throwError("ReferenceError", `${name} is not defined`);
    throw new Error(`${name} is not defined`);
  }

  function readName(name: string): Value {
    if (name === "undefined") return undefined;
    if (name === "NaN") return NaN;
    if (!machine.here.find(name) && machine.globals.has(name)) return machine.globals.get(name);
    const value = findName(name).values.get(name);
    return value === notReady ? machine.throwError("ReferenceError", `Cannot access '${name}' before initialization`) : value;
  }

  // Gives names to the parts of a value, as in `const { name } = user`.
  function* bind(pattern: Pattern, value: Value, set: (name: string, value: Value) => void): Work<void> {
    switch (pattern.type) {
      case "Identifier":
        return set(pattern.name, value);
      case "AssignmentPattern":
        return yield* bind(pattern.left, value === undefined ? yield* evaluate(pattern.right) : value, set);
      case "ArrayPattern":
        if (!(value instanceof ObjectValue)) return machine.refuse(pattern);
        for (const [i, element] of pattern.elements.entries()) {
          if (element?.type === "RestElement") yield* bind(element.argument, toArray(machine, value.items.slice(i)), set);
          else if (element) yield* bind(element, value.values.get(String(i)), set);
        }
        return;
      case "ObjectPattern": {
        if (value === undefined || value === null) return machine.throwError("TypeError", `Cannot destructure ${format(value)}`);
        if (!(value instanceof ObjectValue)) return machine.refuse(pattern);
        const taken = new Set<string>();
        for (const property of pattern.properties) {
          if (property.type === "RestElement") {
            const rest = new ObjectValue(newId("object"));
            value.values.forEach((inner, key) => !taken.has(key) && rest.values.set(key, inner));
            yield* bind(property.argument, rest, set);
          } else {
            const key = (property.key as { name: string }).name;
            taken.add(key);
            yield* bind(property.value, value.owner(key)?.values.get(key), set);
          }
        }
        return;
      }
      default:
        return machine.refuse(pattern);
    }
  }

  // ---- Statements

  function* executeAll(body: AnyNode[]): Work<Done> {
    for (const node of body) {
      const done = yield* execute(node);
      if (done) return done;
    }
  }

  // Runs something with a box of its own inside the running call.
  function* within<T>(title: string, work: (names: Names) => Work<T>): Work<T> {
    const call = machine.calls.findLast(({ names }) => names)!;
    const outer = call.names!;
    const names = new Names(newId("names"), title, outer, outer.self, outer.home);
    names.isBlock = true;
    call.names = names;
    try {
      return yield* work(names);
    } finally {
      call.names = outer;
    }
  }

  const needsBox = (body: AnyNode[]) => body.some((node) => (node.type === "VariableDeclaration" && node.kind !== "var") || node.type === "ClassDeclaration" || node.type === "FunctionDeclaration");

  function* runBlock(body: AnyNode[]): Work<Done> {
    if (!needsBox(body)) return yield* executeAll(body);
    return yield* within("block", function* (names) {
      hoist(names, body, false);
      return yield* executeAll(body);
    });
  }

  function* execute(node: AnyNode): Work<Done> {
    machine.lineNow = lineOf(node);
    switch (node.type) {
      case "FunctionDeclaration":
      case "EmptyStatement":
        return; // known from the start
      case "ExpressionStatement":
        yield* evaluate(node.expression);
        return;
      case "ClassDeclaration": {
        const value = yield* makeClass(node, node.id!.name);
        setNew(machine.here, node.id!.name, value);
        const reason = value.base ? `Its methods are in one box. What is missing there comes from ${value.base.title}.` : "All methods are in one box, and every object of this class shares it.";
        machine.record("name", lineOf(node), `${node.id!.name} is a class`, reason, { touched: [machine.here.id, node.id!.name] });
        return;
      }
      case "VariableDeclaration":
        for (const { id, init } of node.declarations) yield* declare(node.kind, id, init);
        return;
      case "ReturnStatement": {
        const value = node.argument ? yield* evaluate(node.argument) : undefined;
        if (node.argument) giveBack(node.argument, value);
        return { kind: "return", value };
      }
      case "BlockStatement":
        return yield* runBlock(node.body);
      case "IfStatement": {
        const isTrue = Boolean(yield* evaluate(node.test));
        if (drawing === "memory" || drawing === "time") machine.record(drawing === "time" ? "timer" : "name", lineOf(node), `${textOf(node.test)} is ${isTrue}`, isTrue ? "So the next part runs." : node.alternate ? "So the else part runs." : "So this part is skipped.");
        if (isTrue) return yield* execute(node.consequent);
        return node.alternate ? yield* execute(node.alternate) : undefined;
      }
      case "WhileStatement":
        while (yield* evaluate(node.test)) {
          const done = yield* execute(node.body);
          if (done?.kind === "return") return done;
          if (done?.kind === "break") break;
        }
        return;
      case "ForStatement":
        return yield* runFor(node);
      case "ForOfStatement": {
        const items = yield* evaluate(node.right);
        const { left } = node;
        if (left.type !== "VariableDeclaration") return machine.refuse(node);
        let round = 0;
        for (const item of each(items, node)) {
          const done = yield* within(`round ${++round}`, function* (names) {
            yield* bind(left.declarations[0].id, item, (name, value) => setNew(names, name, value));
            machine.record("name", lineOf(node), `${textOf(left.declarations[0].id)} is ${format(item, true)}`, "Each round gets a box of its own.", { touched: [names.id, textOf(left.declarations[0].id)] });
            return yield* execute(node.body);
          });
          if (done?.kind === "return") return done;
          if (done?.kind === "break") break;
        }
        return;
      }
      case "BreakStatement":
        return { kind: "break" };
      case "ContinueStatement":
        return { kind: "continue" };
      case "ThrowStatement": {
        const value = yield* evaluate(node.argument);
        machine.record("error", lineOf(node), `Throw ${messageOf(value)}`, "Nothing below this line runs. The error looks for a catch.");
        throw new Thrown(value);
      }
      case "TryStatement":
        return yield* runTry(node);
      default:
        return machine.refuse(node);
    }
  }

  const messageOf = (value: Value) => (value instanceof ObjectValue && value.kind === "error" ? `"${format(value.values.get("message"))}"` : format(value, true));

  function* runTry({ block, handler, finalizer }: Extract<AnyNode, { type: "TryStatement" }>): Work<Done> {
    const call = machine.calls.findLast(({ names }) => names)!;
    const { names } = call;
    const clean = () => {
      machine.returnTo(call);
      call.names = names;
    };
    try {
      return yield* runBlock(block.body);
    } catch (error) {
      if (!(error instanceof Thrown) || !handler) throw error;
      clean();
      return yield* within("catch", function* (inner) {
        const { param } = handler;
        if (param) yield* bind(param, error.value, (name, value) => setNew(inner, name, value));
        machine.record("error", lineOf(handler), "catch takes the error", `The error is ${messageOf(error.value)}. The program goes on from here.`);
        return yield* runBlock(handler.body.body);
      });
    } finally {
      if (finalizer) {
        clean();
        machine.record("error", lineOf(finalizer), "finally runs", "It always runs, with an error or without one.");
        yield* runBlock(finalizer.body);
      }
    }
  }

  function* runFor(node: Extract<AnyNode, { type: "ForStatement" }>): Work<Done> {
    const { init, test, update, body } = node;
    const isOwn = init?.type === "VariableDeclaration" && init.kind !== "var";
    const call = machine.calls.findLast(({ names }) => names)!;
    const outer = call.names!;
    let round = 0;
    // With `let`, each round gets a copy of the names of the round before.
    const nextRound = (from?: Names) => {
      if (!isOwn) return;
      const names = new Names(newId("names"), `round ${++round}`, outer, outer.self, outer.home);
      names.isBlock = true;
      from?.values.forEach((value, name) => setNew(names, name, value as Value));
      call.names = names;
    };
    try {
      nextRound();
      if (init?.type === "VariableDeclaration") {
        if (isOwn) hoist(call.names!, [init], false);
        yield* execute(init);
      } else if (init) yield* evaluate(init);
      for (;;) {
        if (test && !(yield* evaluate(test))) {
          if (isOwn) call.names = outer;
          machine.record("name", lineOf(node), "The loop ends", `${textOf(test)} is false now.`);
          return;
        }
        const done = yield* execute(body);
        if (done?.kind === "return") return done;
        if (done?.kind === "break") return;
        nextRound(call.names);
        if (update) yield* evaluate(update);
      }
    } finally {
      call.names = outer;
    }
  }

  // The items of anything that `for of` and `...` can walk through.
  function* each(items: Value, node: AnyNode): Generator<Value> {
    if (typeof items === "string") yield* items;
    else if (items instanceof ObjectValue && items.kind === "array") yield* items.items;
    else if (items instanceof PausedValue) {
      for (;;) {
        const result = items.next() as ObjectValue;
        if (result.values.get("done")) return;
        yield result.values.get("value");
      }
    } else if (items instanceof ObjectValue) machine.throwError("TypeError", `${textOf(node)} is not iterable`);
    else machine.refuse(node);
  }

  function* declare(kind: string, id: Pattern, init?: Expression | null): Work<void> {
    if (!init && kind === "var") return; // it has its place from the start
    const isPlain = id.type === "Identifier";
    const value = init ? yield* evaluate(init, isPlain ? id.name : undefined) : undefined;
    const names = kind === "var" ? findName(namesIn(id)[0]) : machine.here;
    yield* bind(id, value, (name, part) => {
      setNew(names, name, part);
      if (kind === "const") names.constants.add(name);
      if (part instanceof ObjectValue || part instanceof FunctionValue || part instanceof PausedValue) part.name ??= name;
      if (part instanceof PromiseValue && part.name === "the promise") part.name = name;
    });
    const all = namesIn(id);
    if (isPlain) machine.record("name", lineOf(id), describeNew(id.name, value, init), reasonFor(value, init), { touched: [names.id, id.name] });
    else {
      const from = init && init.type === "Identifier" ? init.name : "the value";
      const list = all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)} are new names` : `${all[0]} is a new name`;
      machine.record("name", lineOf(id), list, `Each one gets its part of ${from}. Nothing in ${from} changes.`, { touched: [names.id, all[0]] });
    }
  }

  const isSame = (init?: Expression | null) => init?.type === "MemberExpression" || init?.type === "Identifier";
  const kindOf = (value: Value) => (value instanceof ObjectValue && value.kind === "array" ? "array" : "object");

  function describeNew(name: string, value: Value, init?: Expression | null) {
    if (value instanceof FunctionValue) return `${name} holds ${isSame(init) ? "the same" : "a"} function`;
    if (value instanceof ObjectValue) return isSame(init) ? `${name} holds the same ${kindOf(value)}` : `${name} holds ${format(value)}`;
    if (value instanceof PromiseValue || value instanceof PausedValue) return `${name} holds ${format(value)}`;
    return `${name} is ${format(value, true)}`;
  }

  function reasonFor(value: Value, init?: Expression | null): string {
    if (init?.type === "AwaitExpression") return "The promise is done, and this is its value.";
    if (init?.type === "NewExpression") return "The object is ready. It has its own values and shares its methods.";
    if (init?.type === "CallExpression") {
      const name = textOf(init.callee);
      if (name === "structuredClone") return "Everything is copied, also the objects inside.";
      if (name === "Object.create" && value instanceof ObjectValue) return `A new, empty object. What it does not have, it takes from ${value.prototype?.name ?? "its prototype"}.`;
      if (/\.(map|filter|slice|concat|toSorted)$/.test(name)) return "This is a new array. The old one did not change.";
      if (/\.(sort|reverse)$/.test(name)) return "This is no new array. Both names lead to the same one.";
      if (/\.bind$/.test(name)) return "This is a new function. Its this is fixed for ever.";
      if (/\.(reduce|find|some|every|join)$/.test(name)) return "One value is left.";
      if (value instanceof PausedValue) return "Nothing of it has run yet. It waits for next().";
      if (value instanceof PromiseValue) return "The value comes later. The promise stands for it.";
      const home = value instanceof FunctionValue ? homeOf(value) : undefined;
      return home && home.names !== program ? "The call has ended, but its box stays. The function still needs it." : "The call has ended, and it leaves no box behind.";
    }
    if (value instanceof FunctionValue) {
      if (isSame(init)) return "No copy is made. Both arrows lead to one function.";
      return "A function is a value too. The name points to it.";
    }
    if (value instanceof ObjectValue) {
      if (isSame(init)) return `Only the arrow is copied. Both lead to one ${kindOf(value)}.`;
      const isSpread = (init?.type === "ObjectExpression" && init.properties.some(({ type }) => type === "SpreadElement")) || (init?.type === "ArrayExpression" && init.elements.some((element) => element?.type === "SpreadElement"));
      if (isSpread) {
        const hasInner = value.items.some((item) => item instanceof ObjectValue);
        return hasInner ? "The outer box is new. Arrows are copied as arrows, so what is inside is shared." : `A new ${kindOf(value)} with the same values. The old one does not change.`;
      }
      return `The ${kindOf(value)} is a box of its own. The name only points to it.`;
    }
    if (init?.type === "Identifier") return "The value itself is copied. From now on the two names are separate.";
    return machine.here === program ? "The name and its value are in the program's box." : machine.here.isBlock ? "The name lives only in this block." : "The name and its value are in the box of this call.";
  }

  // The step at the end of a call, unless the value was already shown while it changed.
  function giveBack(node: AnyNode, value: Value) {
    if (drawing !== "memory" || node.type === "UpdateExpression" || (node.type === "CallExpression" && !(value instanceof FunctionValue)) || value === undefined && !textOf(node).startsWith("this")) return;
    machine.top.returned = { value };
    const line = lineOf(node);
    if (value instanceof FunctionValue && !value.native) {
      const home = homeOf(value);
      const reason = !home
        ? "It uses no names from outside, so it has nothing to remember."
        : home.names === program
          ? `It uses ${home.name}, which is in the program's box.`
          : `It uses ${home.name}, so it remembers the box where ${home.name} is.`;
      machine.record("return", line, "Return a function", reason);
    } else if (textOf(node).startsWith("this")) {
      const { self } = machine.here;
      const reason =
        self instanceof ObjectValue
          ? `this is ${self.name ?? "the new object"}, so the value comes from there.`
          : "this is undefined, so ?. stops here. Without the ?. this line would be an error.";
      machine.record("return", line, `${textOf(node)} is ${format(value, true)}`, reason);
    } else {
      const isObject = value instanceof ObjectValue;
      machine.record("return", line, `Return ${format(value, true)}`, isObject ? "Only an arrow to it is given back." : "The call ends and gives this back.");
    }
  }

  // ---- Expressions

  function* evaluateAll(nodes: readonly (AnyNode | null)[]): Work<Value[]> {
    const values: Value[] = [];
    for (const node of nodes) {
      if (!node) values.push(undefined);
      else if (node.type === "SpreadElement") values.push(...each(yield* evaluate(node.argument), node.argument));
      else values.push(yield* evaluate(node));
    }
    return values;
  }

  function* keyOf({ property, computed }: { property: AnyNode; computed: boolean }): Work<string> {
    if (computed) return String(yield* evaluate(property));
    return property.type === "Identifier" ? property.name : machine.refuse(property);
  }

  function read(object: Value, key: string, node: AnyNode): Value {
    if (object === undefined || object === null) return machine.throwError("TypeError", `Cannot read properties of ${object} (reading '${key}')`);
    if (object instanceof ObjectValue) return object.kind === "array" && key === "length" ? object.values.size : object.owner(key)?.values.get(key);
    if (object instanceof FunctionValue && key === "prototype") return prototypeOf(object);
    if (object instanceof FunctionValue && key === "name") return object.name;
    if (typeof object === "string" && key === "length") return object.length;
    if (typeof object === "string" && /^\d+$/.test(key)) return object[Number(key)];
    return machine.refuse(node);
  }

  function* evaluate(node: AnyNode, name?: string): Work {
    switch (node.type) {
      case "Literal":
        return node.value as Value;
      case "TemplateLiteral": {
        let text = "";
        for (const [i, { value }] of node.quasis.entries()) {
          text += value.cooked;
          if (i < node.expressions.length) text += format(yield* evaluate(node.expressions[i]));
        }
        return text;
      }
      case "Identifier":
        return readName(node.name);
      case "ThisExpression":
        return machine.here.self;
      case "ParenthesizedExpression":
        return yield* evaluate(node.expression);
      case "ChainExpression":
        try {
          return yield* evaluate(node.expression);
        } catch (error) {
          if (error === skipRest) return undefined;
          throw error;
        }
      case "ArrowFunctionExpression":
      case "FunctionExpression":
        return makeFunction(node as FunctionNode, name, machine.here);
      case "ClassExpression":
        return yield* makeClass(node, name ?? "class");
      case "ArrayExpression":
        return toArray(machine, yield* evaluateAll(node.elements));
      case "ObjectExpression": {
        const object = new ObjectValue(newId("object"));
        for (const property of node.properties) {
          if (property.type === "SpreadElement") {
            const from = yield* evaluate(property.argument);
            if (from instanceof ObjectValue) from.values.forEach((value, key) => object.values.set(key, value));
            continue;
          }
          const key = property.computed ? String(yield* evaluate(property.key)) : property.key.type === "Identifier" ? property.key.name : textOf(property.key);
          const value = yield* evaluate(property.value, key);
          if (value instanceof ObjectValue) value.name ??= name ? `${name}.${key}` : key;
          object.values.set(key, value);
        }
        return object;
      }
      case "MemberExpression": {
        if (node.object.type === "Super") return machine.here.home?.prototype?.owner((node.property as { name: string }).name)?.values.get((node.property as { name: string }).name);
        const object = yield* evaluate(node.object);
        if ((object === undefined || object === null) && node.optional) throw skipRest;
        return read(object, yield* keyOf(node), node);
      }
      case "UnaryExpression": {
        if (node.operator === "delete" && node.argument.type === "MemberExpression") {
          const object = yield* evaluate(node.argument.object);
          const key = yield* keyOf(node.argument);
          if (object instanceof ObjectValue) object.values.delete(key);
          machine.record("name", lineOf(node), `${textOf(node.argument)} is gone`, "delete takes the name out of the object.");
          return true;
        }
        if (node.operator === "typeof" && node.argument.type === "Identifier" && !machine.here.find(node.argument.name) && !known.has(node.argument.name)) return "undefined";
        const value = yield* evaluate(node.argument);
        if (node.operator === "!") return !value;
        if (node.operator === "-") return -Number(value);
        if (node.operator === "+") return Number(value);
        if (node.operator === "void") return undefined;
        if (node.operator === "typeof") return value instanceof FunctionValue ? "function" : typeof value;
        return machine.refuse(node);
      }
      case "BinaryExpression":
        return operate(machine, node.operator, yield* evaluate(node.left as Expression), yield* evaluate(node.right), node);
      case "LogicalExpression": {
        const left = yield* evaluate(node.left);
        const isEnough = node.operator === "&&" ? !left : node.operator === "||" ? Boolean(left) : left !== undefined && left !== null;
        return isEnough ? left : yield* evaluate(node.right);
      }
      case "ConditionalExpression":
        return yield* evaluate((yield* evaluate(node.test)) ? node.consequent : node.alternate);
      case "UpdateExpression": {
        const before = Number(yield* evaluate(node.argument as Expression));
        const after = before + (node.operator === "++" ? 1 : -1);
        yield* assign(node.argument as Pattern, after, node);
        return node.prefix ? after : before;
      }
      case "AssignmentExpression": {
        if (node.operator === "??=" || node.operator === "||=") {
          const old = yield* evaluate(node.left as Expression);
          if (node.operator === "??=" ? old !== undefined && old !== null : old) return old;
        }
        const isPlain = ["=", "??=", "||="].includes(node.operator);
        const left = isPlain ? undefined : yield* evaluate(node.left as Expression);
        const right = yield* evaluate(node.right, node.left.type === "Identifier" ? node.left.name : undefined);
        const value = isPlain ? right : operate(machine, node.operator.slice(0, -1), left, right, node);
        yield* assign(node.left, value, node);
        return value;
      }
      case "AwaitExpression":
        return yield { kind: "await", value: yield* evaluate(node.argument), line: lineOf(node) };
      case "YieldExpression":
        return yield { kind: "yield", value: node.argument ? yield* evaluate(node.argument) : undefined, line: lineOf(node) };
      case "NewExpression":
        return yield* create(node);
      case "CallExpression":
        return yield* call(node);
      default:
        return machine.refuse(node);
    }
  }

  function* assign(target: Pattern, value: Value, node: AnyNode): Work<void> {
    const line = lineOf(node);
    if (target.type === "Identifier") {
      const { name } = target;
      const names = findName(name);
      if (names.values.get(name) === notReady) machine.throwError("ReferenceError", `Cannot access '${name}' before initialization`);
      if (names.constants.has(name)) machine.throwError("TypeError", "Assignment to constant variable.");
      const isNew = !names.shown.has(name);
      setNew(names, name, value);
      const isThing = value instanceof ObjectValue || value instanceof FunctionValue;
      const isCallBox = names === machine.here || (machine.here.isBlock && !names.isBlock && names !== program);
      const place =
        names === program
          ? machine.here === program || machine.here.isBlock && machine.calls.at(-1) === main
            ? isThing ? "The arrow moves. The old value does not change." : "The old value is replaced."
            : `The function finds ${name} in the program's box.`
          : names.isBlock
            ? "This round has its own copy."
            : isCallBox
              ? `${name} is in the box of this call.`
              : `The function finds ${name} in the box it remembers.`;
      machine.record("name", line, isThing ? `${name} points to ${isSame((node as { right?: Expression }).right) ? "the same" : "a new"} ${value instanceof FunctionValue ? "function" : kindOf(value)}` : `${name} is ${isNew ? "" : "now "}${format(value, true)}`, place, { touched: [names.id, name] });
      return;
    }
    if (target.type !== "MemberExpression") {
      yield* bind(target, value, (name, part) => setNew(findName(name), name, part));
      const all = namesIn(target);
      machine.record("name", line, `${all.join(" and ")} get new values`, "The right side is ready first. Then each name takes its part.", { touched: [findName(all[0]).id, all[0]] });
      return;
    }
    const object = yield* evaluate(target.object as Expression);
    const key = yield* keyOf(target);
    if (object === undefined || object === null) return machine.throwError("TypeError", `Cannot set properties of ${object} (setting '${key}')`);
    if (!(object instanceof ObjectValue)) return machine.refuse(node);
    if (object.isFrozen) return machine.throwError("TypeError", `Cannot assign to read only property '${key}' of object '#<Object>'`);
    const isOwn = object.values.has(key);
    const isInherited = !isOwn && object.owner(key);
    object.values.set(key, value);
    if (object.kind === "element") {
      machine.record("page", line, `${nameOf(object)} changes`, `Its ${key === "textContent" ? "text" : key} is now ${format(value, true)}.`, { active: object.id });
      return;
    }
    const where = textOf(target.object);
    const reason = where === "this"
      ? `this is ${object.name ?? "the new object"}, so the value is put there.`
      : isInherited ? `Now ${where} has its own ${key}. The one further up stays as it is.`
      : isOwn ? "The object itself changes. Every arrow that leads here sees it." : "The object gets a new value.";
    machine.record("name", line, `${textOf(target)} is ${isOwn ? "now " : ""}${format(value, true)}`, reason, { touched: [object.id, key] });
  }

  // ---- Functions and classes

  const paramsOf = (node: FunctionNode) => node.params.map(textOf).join(", ");

  function makeFunction(node: FunctionNode, name: string | undefined, names: Names) {
    const text = textOf(node);
    const isArrow = node.type === "ArrowFunctionExpression";
    const params = paramsOf(node);
    const title = !isArrow
      ? `${name ?? "function"}()`
      : !text.includes("\n") && text.length <= 15
        ? text
        : params.length > 5 ? "(…) => …" : `(${params}) => …`;
    const made = new FunctionValue(newId("function"), title, { node, names });
    made.name = name;
    return made;
  }

  function* makeClass(node: Extract<AnyNode, { type: "ClassDeclaration" | "ClassExpression" }>, name: string): Work<FunctionValue> {
    const base = node.superClass ? yield* evaluate(node.superClass) : undefined;
    const made = new FunctionValue(newId("function"), name, {
      native: function* () {
        return machine.throwError("TypeError", `Class constructor ${name} cannot be invoked without 'new'`);
      },
    });
    made.name = name;
    made.isClass = true;
    if (base instanceof FunctionValue) made.base = base;
    const prototype = new ObjectValue(newId("object"), "object", made.base?.prototype);
    prototype.title = `${name}.prototype`;
    prototype.name = prototype.title;
    prototype.maker = made;
    made.prototype = prototype;
    const parts: ClassParts = { fields: [], names: machine.here };
    made.maker = parts;
    for (const part of node.body.body) {
      if (part.type === "PropertyDefinition" && !part.static) parts.fields.push(part);
      else if (part.type !== "MethodDefinition" || part.static || part.key.type !== "Identifier") machine.refuse(part);
      else if (part.kind === "constructor") parts.build = part.value as unknown as FunctionNode;
      else {
        const method = makeFunction(part.value as unknown as FunctionNode, part.key.name, machine.here);
        method.home = prototype;
        prototype.values.set(part.key.name, method);
      }
    }
    return made;
  }

  // Every function that works with `new` has one.
  function prototypeOf(made: FunctionValue) {
    const title = `${made.name}.prototype`;
    return (made.prototype ??= Object.assign(new ObjectValue(newId("object")), { title, name: title, maker: made }));
  }

  function* create(node: Extract<AnyNode, { type: "NewExpression" }>): Work {
    const title = textOf(node.callee);
    const args = yield* evaluateAll(node.arguments);
    if (title === "Error" || title === "TypeError") {
      const error = new ObjectValue(newId("object"), "error");
      error.values.set("name", title).set("message", args[0] ?? "");
      return error;
    }
    if (title === "Promise") return createPromise(args[0], node);
    const made = yield* evaluate(node.callee);
    if (!(made instanceof FunctionValue) || made.isArrow) return machine.throwError("TypeError", `${title} is not a constructor`);
    const object = new ObjectValue(newId("object"), "object", prototypeOf(made));
    object.title = title;
    yield* build(made, args, object, `new ${titleOf(node, args)}`, lineOf(node), "new makes an empty object. In this call, this is that object.");
    return object;
  }

  // Runs the constructor, and the one of the class it extends.
  function* build(made: FunctionValue, args: Value[], object: ObjectValue, title: string, line: number, reason: string): Work<void> {
    const { maker, base } = made;
    const node = maker ? maker.build : made.node;
    if (base && !maker?.build) yield* build(base, args, object, title, line, reason);
    if (!base) yield* addFields(made, object);
    if (!node) return;
    const names = new Names(newId("names"), title, maker?.names ?? made.names, object, made.prototype);
    hoist(names, node.body.type === "BlockStatement" ? node.body.body : [], true);
    machine.withThis.add(names);
    const call: Call = { item: { id: names.id, label: title }, names, isBoxed: true };
    machine.calls.push(call);
    for (const [i, param] of node.params.entries()) yield* bind(param, args[i], (name, value) => setNew(names, name, value));
    machine.record("call", line, `Call ${title}`, reason, { active: names.id });
    yield* executeAll((node.body as unknown as { body: AnyNode[] }).body);
    machine.calls.pop();
  }

  function* addFields(made: FunctionValue, object: ObjectValue): Work<void> {
    if (!made.maker) return;
    const names = new Names(newId("names"), "fields", made.maker.names, object);
    const call: Call = { item: { id: names.id, label: made.title }, names };
    for (const { key, value } of made.maker.fields) {
      machine.calls.push(call);
      const name = (key as { name: string }).name;
      object.values.set(name, value ? yield* evaluate(value, name) : undefined);
      machine.calls.pop();
    }
  }

  function createPromise(executor: Value, node: AnyNode) {
    if (!(executor instanceof FunctionValue)) return machine.refuse(node);
    const promise = new PromiseValue();
    const title = machine.calls.findLast(({ run }) => run)?.item.label;
    if (title) promise.name = title;
    const given = settlers(machine, promise, (value) => resolve(machine, promise, value));
    machine.executors++;
    attemptOnly(promise, () => callNow(executor, given, undefined, { isSilent: true }));
    machine.executors--;
    return promise;
  }

  // An executor only matters for its errors, not for its value.
  function attemptOnly(promise: PromiseValue, work: () => void) {
    const depth = machine.calls.length;
    try {
      work();
    } catch (error) {
      if (!(error instanceof Thrown)) throw error;
      machine.calls.length = depth;
      failed(machine, promise, error.value);
    }
  }

  // ---- Calls

  // The call with its values, such as add(2, 3).
  function titleOf(node: { callee: AnyNode; arguments: AnyNode[] }, args: Value[]) {
    const callee = textOf(node.callee).replace(/^\([^]*\)$/, "function");
    const values = node.arguments.map((argument, i) => {
      if (argument.type === "SpreadElement" || /Function/.test(argument.type)) return "…";
      const value = args[i];
      if (value instanceof Object) return /^(Identifier|ThisExpression)$/.test(argument.type) ? textOf(argument) : "…";
      return format(value, true);
    });
    const title = `${callee}(${values.join(", ")})`;
    return title.length > 18 && values.length > 0 ? `${callee}(…)` : title;
  }

  type Invoke = {
    title?: string;
    line?: number;
    reason?: string;
    item?: { id: string; label: string }; // for a callback that was waiting
    isSilent?: boolean; // the step before already tells it
    onlyLogs?: boolean;
  };

  function* invoke(made: FunctionValue, args: Value[], self: Value, { title = made.title, line = 0, reason = "", item, isSilent, onlyLogs }: Invoke): Work {
    if (made.bound) {
      const { run, given, self: fixed } = made.bound;
      const why = usesThis(run) ? `bind fixed this, so it is ${describeSelf(fixed)}, however you call it.` : `bind already gave it ${given.map((value) => format(value, true)).join(", ")}.`;
      return yield* invoke(run, [...given, ...args], fixed, { title, line, reason: why, item, isSilent, onlyLogs });
    }
    if (made.native) return yield* made.native(self, args, tree);
    const node = made.node!;
    const names = new Names(newId("names"), title, made.names, made.isArrow ? made.names!.self : self, made.isArrow ? made.names!.home : made.home);
    if (node.body.type === "BlockStatement") hoist(names, node.body.body, true);
    const readsThis = usesThis(made) && !made.isArrow;
    if (readsThis) machine.withThis.add(names);
    const call: Call = { item: item ?? { id: names.id, label: title }, names, run: made, isBoxed: readsThis || hasOwnNames(made), reason: onlyLogs ? reason : undefined };
    machine.calls.push(call);
    for (const [i, param] of node.params.entries()) {
      if (param.type === "RestElement") yield* bind(param.argument, toArray(machine, args.slice(i)), (name, value) => setNew(names, name, value));
      else yield* bind(param, args[i], (name, value) => setNew(names, name, value));
    }
    if (node.generator) {
      machine.calls.pop();
      return makePaused(call, made, title);
    }
    if (!isSilent && !onlyLogs) machine.record("call", line, item ? `Run ${title}` : `Call ${title}`, reason, { active: call.item.id });
    if (node.async) return startAsync(call, made, title, line);
    let result: Value;
    try {
      result = yield* runBody(made);
    } catch (error) {
      if (error instanceof Thrown) {
        machine.returnTo(call);
        machine.calls.pop();
        if (!isSilent && !onlyLogs) machine.record("error", 0, `${title} stops`, item ? "It has no catch, so the promise of this then fails." : "It has no catch, so the error goes on to its caller.");
      }
      throw error;
    }
    machine.calls.pop();
    if (drawing === "engine" && result !== undefined && !isSilent && !onlyLogs && !item) {
      machine.record("return", line, `${title} gives back ${format(result, true)}`, "The call is done, so it leaves the call stack.");
    }
    return result;
  }

  function* runBody({ node }: FunctionValue): Work {
    const { body } = node!;
    if (body.type !== "BlockStatement") {
      const value = yield* evaluate(body);
      giveBack(body, value);
      return value;
    }
    const done = yield* executeAll(body.body);
    return done?.kind === "return" ? done.value : undefined;
  }

  // For callbacks, which start outside of any other call.
  function callNow(made: FunctionValue, args: Value[], self: Value, options: Invoke): Value {
    return finish(invoke(made, args, self, options));
  }
  function finish<T>(work: Work<T>): T {
    const step = work.next();
    if (!step.done) throw new Error(`Line ${step.value.line}: ${step.value.kind} is not inside the right kind of function`);
    return step.value;
  }

  function* call(node: CallExpression): Work {
    const { callee } = node;
    const text = textOf(callee);
    if (text === "console.log") return yield* print(node);
    if (text === "setTimeout") return setTimer(node, yield* evaluateAll(node.arguments));
    if (text === "clearTimeout") return clearTimer(node, (yield* evaluateAll(node.arguments))[0]);
    if (Object.hasOwn(builtIns, text)) return builtIns[text](machine, yield* evaluateAll(node.arguments), node);
    const line = lineOf(node);
    if (callee.type === "Super") {
      const args = yield* evaluateAll(node.arguments);
      const made = machine.here.home?.maker;
      const self = machine.here.self as ObjectValue;
      if (!made?.base) return machine.refuse(node);
      yield* build(made.base, args, self, `super(${args.map((arg) => format(arg, true)).join(", ")})`, line, `super runs the constructor of ${made.base.title}, with the same this.`);
      yield* addFields(made, self);
      return undefined;
    }
    if (callee.type !== "MemberExpression") {
      const made = yield* evaluate(callee as Expression);
      const args = yield* evaluateAll(node.arguments);
      if (made === undefined && node.optional) return undefined;
      if (!(made instanceof FunctionValue)) return machine.throwError("TypeError", `${text} is not a function`);
      return yield* start(made, args, undefined, node, "Nothing stands left of a dot, so this is undefined.");
    }
    const isSuper = callee.object.type === "Super";
    const object = isSuper ? machine.here.self : yield* evaluate(callee.object as Expression);
    if ((object === undefined || object === null) && callee.optional) throw skipRest;
    const key = yield* keyOf(callee);
    if (object instanceof PromiseValue) return follow(object, key, yield* evaluateAll(node.arguments), node);
    if (object instanceof PausedValue && key === "next") return object.next((yield* evaluateAll(node.arguments))[0]);
    if (object instanceof FunctionValue && ["call", "apply", "bind"].includes(key)) return yield* callWith(object, key, node);
    if (object instanceof ObjectValue && (object.kind === "element" || object.kind === "event") && !object.values.has(key)) return callPage(object, key, yield* evaluateAll(node.arguments), node);
    if (object instanceof ObjectValue && object.kind === "array" && !object.values.has(key)) return yield* callArray(machine, object, key, yield* evaluateAll(node.arguments), node, (made, args, self) => invoke(made, args, self, callbackOf(made, args, node)));
    if (typeof object === "string" || typeof object === "number") return callText(machine, object, key, yield* evaluateAll(node.arguments), node);
    const owner = isSuper ? machine.here.home?.prototype?.owner(key) : object instanceof ObjectValue ? object.owner(key) : undefined;
    const method = owner ? owner.values.get(key) : read(object, key, callee);
    const args = yield* evaluateAll(node.arguments);
    if (!(method instanceof FunctionValue)) return machine.throwError("TypeError", `${text} is not a function`);
    const name = (object as ObjectValue).name ?? "the object";
    const about = isSuper
      ? `super looks further up, in ${owner?.title}. this stays the same.`
      : owner && owner !== object
        ? `There is no ${key} in ${name} itself. It is found in ${owner.title ?? owner.name}.`
        : callee.object.type === "ThisExpression" ? `this is ${name}, so its ${key} runs.` : `Look left of the dot: there stands ${name}, so this is ${name}.`;
    return yield* start(method, args, object, node, about, owner !== object || isSuper);
  }

  const callbackOf = (made: FunctionValue, args: Value[], node: AnyNode): Invoke => ({
    title: made.node?.type === "ArrowFunctionExpression" ? made.title : `${made.name ?? "function"}(${format(args[0], true)})`,
    line: lineOf(node),
    reason: `The array calls this function for ${format(args[0], true)}.`,
  });

  // Calls one of the program's own functions, and says why this call is special.
  function* start(made: FunctionValue, args: Value[], self: Value, node: CallExpression, aboutThis: string, isSpecial = false): Work {
    const home = made.node && homeOf(made);
    const reason =
      (usesThis(made) && !made.isArrow) || isSpecial
        ? aboutThis
        : usesThis(made)
          ? `An arrow function has no this of its own. It takes the one from outside, and that is ${describeSelf(made.names!.self)}.`
          : hasOwnNames(made)
            ? drawing === "memory" ? "Each call gets a new box for its own names." : "It goes on top of the call stack. What is below has to wait."
            : home && drawing === "memory"
              ? home.names === program ? made.names === program ? "The function runs from its first line." : "It has no names of its own, so it looks in the program's box." : "It has no names of its own, so it looks in the box it remembers."
              : drawing === "memory" ? "The function runs from its first line." : "It goes on top of the call stack. What is below has to wait.";
    return yield* invoke(made, args, self, { title: titleOf(node, args), line: lineOf(node), reason });
  }

  const describeSelf = (self: Value) => (self instanceof ObjectValue ? (self.name ?? "the new object") : format(self));

  function* callWith(made: FunctionValue, key: string, node: CallExpression): Work {
    const [self, ...rest] = yield* evaluateAll(node.arguments);
    const given = key === "apply" ? (rest[0] instanceof ObjectValue ? rest[0].items : []) : rest;
    if (key !== "bind") return yield* start(made, given, self, node, `${key}() sets this by hand. Here it is ${describeSelf(self)}.`);
    const bound = new FunctionValue(newId("function"), "bound function", { native: () => machine.refuse(node) });
    bound.bound = { self, run: made, given };
    return bound;
  }

  // ---- The console

  const logLabel = (node: CallExpression) => `log(${node.arguments.map(textOf).join(", ")})`;
  const shorten = (text: string) => (text.length > 16 ? "log(…)" : text);

  function* print(node: CallExpression): Work {
    const values = yield* evaluateAll(node.arguments);
    if (values.some((value) => value instanceof Object)) throw new Error(`Line ${lineOf(node)}: print text or numbers, because browsers show objects in their own ways`);
    const text = values.map((value) => format(value)).join(" ");
    const { top } = machine;
    const own = top?.reason; // a callback that only logs is the log itself
    const id = own ? top.item.id : newId("log");
    if (!own) machine.calls.push({ item: { id, label: shorten(logLabel(node)) } });
    machine.prints.push({ id: `print ${id}`, text, from: id, at: machine.now });
    machine.record("print", lineOf(node), `Print ${text}`, own ?? reasonToPrint(node, values), { active: id, touched: touchedBy(node) });
    if (!own) machine.calls.pop();
    return undefined;
  }

  // Where a printed value comes from, when it is one name of one object.
  function sourceOf(node: CallExpression) {
    const [first] = node.arguments;
    if (node.arguments.length !== 1 || first.type !== "MemberExpression" || first.computed || first.object.type !== "Identifier" || first.property.type !== "Identifier") return;
    const object = machine.here.find(first.object.name)?.values.get(first.object.name);
    const key = first.property.name;
    return object instanceof ObjectValue && object.kind !== "array" ? { object, key, owner: object.owner(key) } : undefined;
  }
  function touchedBy(node: CallExpression): [string, string] | undefined {
    const from = sourceOf(node);
    if (from?.owner) return [from.owner.id, from.key];
    const [first] = node.arguments;
    if (node.arguments.length !== 1 || first.type !== "Identifier") return;
    const names = machine.here.find(first.name);
    return names && [names.id, first.name];
  }

  function reasonToPrint(node: CallExpression, values: Value[]) {
    const [first] = node.arguments;
    const shown = format(values[0], true);
    const from = sourceOf(node);
    if (from && !from.owner) return `There is no ${from.key} in ${textOf(node.arguments[0]).split(".")[0]}, so the answer is undefined.`;
    if (from?.owner && from.owner !== from.object) return `It has no ${from.key} of its own, so the one of ${from.owner.title ?? from.owner.name} is used.`;
    if (values.length === 1 && first.type === "CallExpression" && drawing !== "page") return `${shortText(first)} gave back ${shown}.`;
    if (values.length === 1 && first.type === "Identifier" && drawing === "memory") {
      const names = machine.here.find(first.name);
      const place = names === machine.here ? "" : names === program ? " It is in the program's box." : names?.isBlock ? " It is in the box of its round." : " It is in the box outside.";
      return `${first.name} is ${shown}.${place}`;
    }
    if (values.length === 1 && !["Literal", "TemplateLiteral", "Identifier", "AwaitExpression"].includes(first.type) && drawing !== "page") return `${shortText(first)} is ${shown}.`;
    if (drawing === "page") return "The function of this element runs.";
    if (drawing === "memory") return "This line runs now.";
    if (drawing === "time") return `It runs at ${machine.now} ms.`;
    return machine.calls.length <= 2 && machine.calls[0] === main ? "This is a normal call, so it runs now." : "This is a normal call inside the function, so it runs now.";
  }
  const shortText = (node: AnyNode) => {
    const text = textOf(node).replace(/\s+/g, " ");
    return text.length > 40 ? "This" : text;
  };

  // ---- Timers

  // A function that only logs one thing is named after it, which is easier to follow.
  function jobFor(value: Value, node: AnyNode): { item: { id: string; label: string }; name: string; holds: FunctionValue; onlyLogs: boolean } {
    if (!(value instanceof FunctionValue)) return machine.refuse(node);
    const body = value.node?.body;
    const log = body?.type === "CallExpression" && textOf(body.callee) === "console.log" ? body : undefined;
    const only = log?.arguments[0];
    const text = body && body.type !== "BlockStatement" && !log ? textOf(body) : undefined;
    const label = log ? shorten(logLabel(log)) : text && text.length <= 16 ? text : value.title;
    return {
      item: { id: newId("job"), label },
      name: only?.type === "Literal" ? String(only.value) : log || /=>/.test(label) ? (log ? label : "the callback") : label,
      holds: value,
      onlyLogs: Boolean(log),
    };
  }

  // Does this timer only settle a promise? Then it is named after the call that made the promise.
  function settlerIn(value: Value) {
    if (!(value instanceof FunctionValue)) return;
    if (value.settles) return value.settles;
    const body = value.node?.body;
    if (body?.type !== "CallExpression" || body.callee.type !== "Identifier") return;
    const inner = value.names!.find(body.callee.name)?.values.get(body.callee.name);
    return inner instanceof FunctionValue ? inner.settles : undefined;
  }

  const callName = () => machine.calls.findLast(({ item, run }) => run && !/=>/.test(item.label))?.item.label;

  function setTimer(node: CallExpression, [value, time, ...given]: Value[]): number {
    const line = lineOf(node);
    const job = jobFor(value, node.arguments[0]);
    const ms = time === undefined ? 0 : Number(time);
    const settles = settlerIn(value) ?? (drawing === "time" && machine.executors > 0 ? "done" : undefined);
    const name = settles ? callName() : undefined;
    if (name) {
      job.item.label = name;
      job.name = name;
    }
    const key = Number(newId(""));
    const isEvent = drawing === "time" && machine.top === main;
    const timer: Timer = { ...job, line, key, from: machine.now, time: machine.now + ms, badge: short(ms), isEvent, run: () => runTimer(timer, given, job.onlyLogs, settles) };
    machine.timers.push(timer);
    if (isEvent) return key;
    if (drawing === "time") {
      const label = callName() ?? job.name;
      machine.bars.push({ id: job.item.id, label, from: machine.now, to: machine.now + ms, end: "running" });
      machine.record("timer", line, settles ? `${label} starts` : "A timer starts", machine.now ? `It ends in ${inWords(ms)}, at ${machine.now + ms} ms.` : `It ends in ${inWords(ms)}.`, { active: job.item.id });
      return key;
    }
    machine.calls.push({ item: { id: newId("call"), label: "setTimeout" } });
    machine.record("timer", line, `The timer takes ${job.name}`, ms === 0 ? "Even 0 ms means later, not now. The program does not wait." : `The browser counts ${inWords(ms)}. The program does not wait.`, { active: job.item.id });
    machine.calls.pop();
    if (ms === 0) finishTimers(line, `${capital(job.name)} waits in the task queue`, "Its time is over, but the program is still running.");
    return key;
  }

  function clearTimer(node: AnyNode, key: Value) {
    const timer = machine.timers.find((some) => some.key === key);
    if (!timer) return undefined;
    machine.timers = machine.timers.filter((some) => some !== timer);
    const bar = machine.bars.find(({ id }) => id === timer.item.id);
    if (bar) Object.assign(bar, { end: "stopped", to: machine.now });
    machine.record("timer", lineOf(node), bar ? "The old timer is stopped" : `The timer of ${timer.name} is stopped`, "Its function will never run.", { active: timer.item.id });
    return undefined;
  }

  function runTimer(timer: Timer, given: Value[], onlyLogs: boolean, settles?: "done" | "failed") {
    const { item, name, line, holds } = timer;
    if (timer.isEvent) {
      const label = holds!.node?.body.type === "CallExpression" ? textOf(holds!.node.body) : name;
      machine.events.push({ id: item.id, at: machine.now, label });
      machine.record("event", line, `${machine.now} ms: ${label}`, "This call comes from outside, such as a key or a click.", { active: item.id });
      callNow(holds!, given, undefined, { item, isSilent: true });
      return;
    }
    const bar = machine.bars.find(({ id }) => id === item.id);
    if (bar) bar.end = settles === "failed" ? "failed" : "done";
    if (drawing === "time" && !onlyLogs) machine.record("timer", line, settles ? `${bar!.label} ${settles === "done" ? "is ready" : "fails"}` : "The time is over", settles ? `It took ${inWords(timer.time - timer.from)}.` : "Nobody stopped this timer, so its function runs.", { active: item.id });
    if (settles && drawing === "engine") {
      const frame: Call = { item };
      machine.calls.push(frame);
      machine.record("timer", line, settles === "done" ? `${capital(name)} is ready` : `${capital(name)} fails`, settles === "done" ? "Its time is over, so its promise is done now." : "Its promise now holds an error.", { active: item.id });
      // A function of its own brings its own place on the stack.
      if (!holds!.native) machine.calls.pop();
      callNow(holds!, given, undefined, { item, isSilent: true });
      if (holds!.native) machine.calls.pop();
      return;
    }
    callNow(holds!, given, undefined, { title: holds!.isArrow ? name : item.label, item, line, reason: "The promise queue is empty, so the next task may run.", onlyLogs, isSilent: drawing === "memory" && onlyLogs });
  }

  // Timers that are done go to the task queue, the earliest first.
  function finishTimers(line: number, result: string, reason: string) {
    const done = machine.timers.filter(({ time }) => time <= machine.now).sort((a, b) => a.time - b.time);
    machine.timers = machine.timers.filter((timer) => !done.includes(timer));
    machine.tasks.push(...done);
    if (drawing === "engine") machine.record("timer", line, result, reason, { active: done[0].item.id });
  }

  // ---- Promises, async functions and generators

  function follow(promise: PromiseValue, key: string, args: Value[], node: CallExpression): Value {
    if (!["then", "catch", "finally"].includes(key)) return machine.refuse(node);
    const [onDone, onFailed] = key === "catch" ? [undefined, args[0]] : [args[0], key === "finally" ? args[0] : args[1]];
    const at = node.arguments[0];
    const { item, holds, onlyLogs, ...job } = jobFor(args[0], at);
    // What a catch does is clear, so its name says more than its code.
    const isNamed = key !== "then" && !/^\w+$/.test(job.name);
    const name = isNamed ? key : job.name;
    if (isNamed) item.label = key;
    const line = lineOf(at);
    const next = new PromiseValue();
    next.name = name;
    const run = (state: "done" | "failed", value: Value) => {
      const handler = state === "done" ? onDone : onFailed;
      if (!(handler instanceof FunctionValue)) {
        const why = state === "done" ? "There is no error, so catch has nothing to do." : "An error is on its way, and then does not take errors.";
        machine.record("promise", line, `${capital(name)} is skipped`, why);
        if (state === "done") settle(machine, next, state, value);
        else failed(machine, next, value);
        return;
      }
      const given = key === "finally" ? [] : [value];
      const reason = key === "catch" ? "There is an error, so catch runs." : key === "finally" ? "finally runs in both cases." : machine.tasks.length > 0 ? "The promise queue goes before the task queue." : "It is next in the promise queue.";
      const work = () => callNow(handler, given, undefined, { title: name, item, line, reason, onlyLogs });
      if (key !== "finally") return attempt(machine, next, work);
      attempt(machine, next, () => {
        const waits = toPromise(machine, work());
        const after = new PromiseValue();
        listen(machine, waits, { name: "", line: 0, run: (inner, error) => (inner === "failed" ? failed(machine, after, error) : state === "done" ? settle(machine, after, state, value) : failed(machine, after, value)) });
        return after;
      });
    };
    machine.calls.push({ item: { id: newId("call"), label: key } });
    const isReady = promise.state !== "waiting";
    listen(machine, promise, { item, name, line, holds, run });
    if (isReady) machine.record("promise", line, `${capital(name)} waits in the promise queue`, "The promise is ready, but the program is still running.", { active: item.id });
    else machine.record("promise", line, `${capital(name)} has to wait for ${promise.name}`, `It may join the queue only when ${promise.name} is done.`);
    machine.calls.pop();
    return next;
  }

  function startAsync(call: Call, made: FunctionValue, title: string, line: number): PromiseValue {
    const result = new PromiseValue();
    result.name = title;
    const body = runBody(made);
    const leave = () => {
      machine.returnTo(call);
      machine.calls.pop();
    };
    const go = (send: () => IteratorResult<Pause, Value>) => {
      let step: IteratorResult<Pause, Value>;
      try {
        step = send();
      } catch (error) {
        if (!(error instanceof Thrown)) throw error;
        leave();
        machine.record("error", 0, `${title} fails`, "It has no catch, so its promise now holds the error.");
        return failed(machine, result, error.value);
      }
      leave();
      if (step.done) {
        machine.record("return", line, `${title} is done`, step.value === undefined ? "Its last line has run, so its promise is done." : `Its promise now holds ${format(step.value, true)}.`);
        return resolve(machine, result, step.value);
      }
      if (step.value.kind !== "await") throw new Error("yield is not inside a generator");
      const { value, line: at } = step.value;
      const promise = toPromise(machine, value);
      const isReady = promise.state !== "waiting";
      if (!isReady) machine.paused.push({ ...call.item, badge: "await" });
      listen(machine, promise, {
        item: call.item,
        name: title,
        line: at,
        run: (state, value) => {
          machine.calls.push(call);
          const reason = state === "failed" ? "The promise failed, so await throws the error here." : value === undefined || value === null ? "The wait is over. It goes on after the await." : `The wait is over, and await gives ${format(value, true)}.`;
          machine.record("promise", at, `${title} goes on`, reason, { active: call.item.id });
          go(() => (state === "done" ? body.next(value) : body.throw(new Thrown(value))));
        },
      });
      machine.record("promise", at, `${title} pauses`, isReady ? "The value is ready, but await always lets the other code go first." : "It leaves the call stack and waits. Other code can run now.", { active: call.item.id });
    };
    go(() => body.next());
    return result;
  }

  function makePaused(call: Call, made: FunctionValue, title: string) {
    const body = runBody(made);
    const line = lineOf(made.node!);
    const park = () => machine.paused.push({ ...call.item, badge: "paused" });
    let hasStarted = false;
    park();
    machine.record("call", line, `${title} is made`, "Nothing of it has run yet. It waits for next().", { active: call.item.id });
    const answer = (value: Value, done: boolean) => {
      const object = new ObjectValue(newId("object"));
      object.values.set("value", value).set("done", done);
      return object;
    };
    const paused = new PausedValue(call.item, (sent) => {
      if (paused.isDone) return answer(undefined, true);
      machine.paused = machine.paused.filter(({ id }) => id !== call.item.id);
      machine.calls.push(call);
      machine.record("call", line, `${title} runs`, hasStarted ? "next() lets it go on after the last yield." : "next() lets it run to the first yield.", { active: call.item.id });
      hasStarted = true;
      const step = body.next(sent);
      machine.returnTo(call);
      machine.calls.pop();
      if (step.done) {
        paused.isDone = true;
        machine.record("return", line, `${title} is done`, "There is no yield left, so done is true.");
        return answer(step.value, true);
      }
      park();
      machine.record("promise", step.value.line, `yield ${format(step.value.value, true)}`, "It gives this value and pauses. It keeps its place and its names.", { active: call.item.id });
      return answer(step.value.value, false);
    });
    return paused;
  }

  // ---- The page

  function callPage(object: ObjectValue, key: string, args: Value[], node: CallExpression): Value {
    const line = lineOf(node);
    if (object.kind === "event") {
      if (key !== "stopPropagation") return machine.refuse(node);
      object.values.set("stopped", true);
      machine.record("page", line, "The event stops here", "stopPropagation() ends its way. No other element hears of it.");
      return undefined;
    }
    const [first, second, third] = args;
    switch (key) {
      case "addEventListener":
        if (!(second instanceof FunctionValue)) return machine.refuse(node);
        object.listeners.push({ run: second, capture: third === true });
        machine.record("page", line, `${nameOf(object)} listens`, third === true ? "true means: on the way down, before the others." : "The function waits until a click comes by.", { active: object.id });
        return undefined;
      case "append":
        if (!(first instanceof ObjectValue)) return machine.refuse(node);
        append(object, first);
        machine.record("page", line, `${nameOf(first)} is added`, `It is a new child of ${nameOf(object)}. Nobody gave it a listener.`, { active: first.id });
        return undefined;
      case "matches":
        return object.values.get("tagName") === String(first).toUpperCase();
      case "click":
        click(machine, object, line, (made, event, self) => void callNow(made, [event], self, { isSilent: true, item: { id: newId("job"), label: "listener" } }));
        return undefined;
      default:
        return machine.refuse(node);
    }
  }

  // ---- The program, then the event loop

  function runJob({ run }: Job) {
    try {
      run();
    } catch (error) {
      if (!(error instanceof Thrown)) throw error;
      machine.calls.length = 0;
      printError(machine, error.value, "Nothing took the error, so the console shows it.");
    }
  }

  hoist(program, tree.body, true);
  const all = { engine: "call", memory: "name", time: "timer", page: "page" } as const;
  machine.record(all[drawing], 0, "Ready", "Nothing has run yet.");
  const ready = machine.steps.pop()!;
  try {
    finish(executeAll(tree.body));
  } catch (error) {
    if (!(error instanceof Thrown)) throw error;
    machine.calls.length = 1;
    printError(machine, error.value, "Nothing took the error, so the program stops.", machine.lineNow);
    return { start: ready, steps: machine.steps };
  }
  machine.calls.pop();

  const isShown = (jobs: Job[]) => jobs.some(({ item }) => item);
  if (isShown(machine.promises) || isShown(machine.tasks)) machine.record("promise", 0, "The call stack is empty", "The program has reached its end. Now the event loop looks in both queues.");
  for (;;) {
    const promised = machine.promises.shift();
    if (promised) {
      runJob(promised);
      continue;
    }
    reportLost(machine);
    const task = machine.tasks.shift();
    if (task) {
      runJob(task);
      continue;
    }
    const next = machine.timers.toSorted((a, b) => a.time - b.time)[0];
    if (!next) break;
    const passed = next.time - machine.now;
    machine.now = next.time;
    finishTimers(0, `${inWords(passed)} later, ${next.name} is ready`, "The time is over, so it moves to the task queue.");
  }
  return { start: ready, steps: machine.steps };
}
