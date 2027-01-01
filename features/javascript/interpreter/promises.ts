import { capital, type Machine } from "./machine.ts";
import { format, ObjectValue, PromiseValue, Thrown, type Reaction, type Value } from "./values.ts";

// Promises, with the same number of turns in the queue as the real ones.

export function settle(machine: Machine, promise: PromiseValue, state: "done" | "failed", value: Value) {
  if (promise.state !== "waiting") return;
  promise.state = state;
  promise.value = value;
  for (const reaction of promise.reactions.splice(0)) {
    enqueue(machine, promise, reaction);
    if (!reaction.item) continue;
    const why = state === "done" ? `${capital(promise.name)} is done, so this may go on.` : `${capital(promise.name)} has failed, so the error is passed on.`;
    machine.record("promise", reaction.line, `${capital(reaction.name)} joins the promise queue`, why, { active: reaction.item.id });
  }
}

// A promise inside a promise: the outer one waits for the inner one, and that takes two more turns.
export function resolve(machine: Machine, promise: PromiseValue, value: Value) {
  if (promise.state !== "waiting" || promise.isLocked) return;
  if (!(value instanceof PromiseValue)) return settle(machine, promise, "done", value);
  promise.isLocked = true;
  const follow = () => listen(machine, value, { name: "", line: 0, run: (state, result) => settle(machine, promise, state, result) });
  machine.promises.push({ name: "", line: 0, run: follow });
}

export function listen(machine: Machine, promise: PromiseValue, reaction: Reaction) {
  promise.isHandled = true;
  if (promise.state === "waiting") promise.reactions.push(reaction);
  else enqueue(machine, promise, reaction);
}

function enqueue(machine: Machine, { state, value }: PromiseValue, { run, ...reaction }: Reaction) {
  const { item } = reaction;
  if (item) machine.paused = machine.paused.filter(({ id }) => id !== item.id);
  machine.promises.push({ ...reaction, run: () => run(state as "done" | "failed", value) });
}

export function toPromise(machine: Machine, value: Value) {
  if (value instanceof PromiseValue) return value;
  const promise = new PromiseValue();
  settle(machine, promise, "done", value);
  return promise;
}

// Runs some work, and gives its value or its error to the promise.
export function attempt(machine: Machine, promise: PromiseValue, work: () => Value) {
  const depth = machine.calls.length;
  const { top } = machine;
  const names = top?.names;
  try {
    resolve(machine, promise, work());
  } catch (error) {
    if (!(error instanceof Thrown)) throw error;
    machine.calls.length = depth;
    if (top) top.names = names;
    failed(machine, promise, error.value);
  }
}

const lost = new WeakMap<Machine, PromiseValue[]>();

export function failed(machine: Machine, promise: PromiseValue, value: Value) {
  if (promise.isLocked) return;
  settle(machine, promise, "failed", value);
  lost.set(machine, [...(lost.get(machine) ?? []), promise]);
}

// An error that nobody handles ends up in the console.
export function reportLost(machine: Machine) {
  for (const promise of (lost.get(machine) ?? []).filter(({ isHandled }) => !isHandled)) {
    printError(machine, promise.value, "No catch took the error, so the console shows it.");
  }
  lost.delete(machine);
}

export function printError(machine: Machine, value: Value, reason: string, line = 0) {
  const isOwn = !(value instanceof ObjectValue) || value.values.get("name") === "Error";
  const message = value instanceof ObjectValue ? String(value.values.get("message")) : format(value);
  const text = isOwn ? `Error: ${message}` : format(value);
  const id = machine.newId("error");
  machine.prints.push({ id: `print ${id}`, text, isError: true, at: machine.now });
  machine.record("print", line, isOwn ? `Uncaught error: ${message}` : `Uncaught ${text}`, isOwn ? reason : `${message.replace(/\.$/, "")}.`);
}

// ---- Promise.all and the others

type Entry = { state: "done" | "failed"; value: Value };

export function together(machine: Machine, kind: string, values: Value[], toArray: (values: Value[]) => Value): PromiseValue {
  const result = new PromiseValue();
  result.name = `Promise.${kind}`;
  const entries: Entry[] = [];
  let open = values.length;
  values.forEach((value, i) => {
    const run = (state: "done" | "failed", value: Value) => {
      entries[i] = { state, value };
      open--;
      if (kind === "race") settleAs(machine, result, state, value);
      else if (kind === "all" && state === "failed") settleAs(machine, result, state, value);
      else if (kind === "any" && state === "done") settle(machine, result, state, value);
      else if (open === 0) settle(machine, result, "done", toArray(kind === "allSettled" ? entries.map(report) : entries.map(({ value }) => value)));
    };
    listen(machine, toPromise(machine, value), { name: "", line: 0, run });
  });
  const report = ({ state, value }: Entry) => {
    const object = new ObjectValue(machine.newId("object"));
    object.values.set("status", state === "done" ? "fulfilled" : "rejected").set(state === "done" ? "value" : "reason", value);
    return object;
  };
  return result;
}

const settleAs = (machine: Machine, promise: PromiseValue, state: "done" | "failed", value: Value) =>
  state === "failed" ? failed(machine, promise, value) : settle(machine, promise, state, value);
