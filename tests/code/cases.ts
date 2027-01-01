// Every DSA lesson with inputs, the right answers and the lines its animation highlights.
import { loadLinkedListContent } from "../../features/linked-list/content.ts";
import { deleteSteps, insertSteps, readMethods } from "../../features/linked-list/linked-list.ts";
import { createBinarySearchSteps } from "../../features/searching/binary-search.ts";
import { loadSearchContent } from "../../features/searching/content.ts";
import { sortAlgorithms, type SortSlug } from "../../features/sorting/algorithms.ts";
import { loadSortContent } from "../../features/sorting/content.ts";
import type { SortAlgorithm } from "../../features/sorting/step.ts";
import { loadStructureContent } from "../../features/stack-queue/content.ts";
import { applyAction, createState, type StructureName } from "../../features/stack-queue/structures.ts";
import { exampleOf, trace, type Input, type TraceLesson } from "../../features/trace/lesson.ts";
import { allTraceLessons } from "../../features/trace/find-lesson.ts";
import { createRandom, handPickedInputs, randomInputs } from "../../features/trace/random-input.ts";
import { fromTree } from "../../features/trace/tree.ts";

type Step = { line: number; variables?: object };
export type Case = {
  args: unknown[];
  expected: unknown;
  lines: number[]; // the JavaScript lines the animation highlights for this input
};
export type ShownLesson = { slug: string; name: string; code: string[]; cases: Case[]; variables: string[] };

const CASES = 60;

// Trees and lists are objects. Every language gets them as plain data instead.
function toData(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toData);
  if (typeof value !== "object" || value === null) return value;
  if ("left" in value) return { tree: fromTree(value as Parameters<typeof fromTree>[0]) };
  const nodes: object[] = [];
  let node: object | null = value;
  while (node && !nodes.includes(node)) {
    nodes.push(node);
    node = (node as { next: object | null }).next;
  }
  return { values: nodes.map((one) => (one as unknown as { value: number }).value), loop: node ? nodes.indexOf(node) : -1 };
}

// The same answer looks different in each language. These are the agreed forms.
function agree(slug: string, answer: unknown): unknown {
  if (slug === "tree-traversals") return Object.values(answer as object);
  if (slug === "topological-sort") return answer ?? []; // no order is possible
  const replace = (value: unknown): unknown =>
    value === Infinity ? "inf" : Array.isArray(value) ? value.map(replace) : value;
  return replace(answer);
}

function build(slug: string, code: string[], inputs: { args: unknown[]; steps: Step[] }[], call?: string, result?: (output: unknown) => unknown): ShownLesson {
  const source = code.join("\n");
  const name = /^(?:function|class) (\w+)/.exec(source)?.[1] ?? "LinkedList";
  const run = new Function(call?.includes("${code}") ? call.replace("${code}", source) : `${source}\nreturn ${call ?? name};`)();
  const cases = inputs.map(({ args, steps }) => {
    const plain = toData(args) as unknown[]; // before the code changes them
    const output = run(...args);
    return {
      args: structuredClone(plain),
      expected: agree(slug, result ? result(output) : output),
      lines: [...new Set(steps.map(({ line }) => line))].filter((line) => line > 0),
    };
  });
  const variables = [...new Set(inputs.flatMap(({ steps }) => steps.flatMap(({ variables = {} }) => Object.keys(variables))))];
  return { slug, name, code, cases, variables };
}

function traced(slug: string, lesson: TraceLesson) {
  const inputs = [exampleOf(lesson), ...handPickedInputs(slug, lesson), ...randomInputs(lesson, CASES - 1)].map((input: Input) => {
    const copy = structuredClone(input);
    return { args: lesson.harness?.args?.(copy) ?? Object.values(copy), steps: trace(lesson, input).steps };
  });
  return build(slug, lesson.code, inputs, lesson.harness?.call, lesson.harness?.result);
}

function sorted(slug: SortSlug) {
  const { createSteps, checkInput }: SortAlgorithm = sortAlgorithms[slug];
  const { code } = loadSortContent(slug);
  const random = createRandom(11);
  const lists = Array.from({ length: CASES * 12 }, (_, i) =>
    Array.from({ length: random(1, 9) }, () => (i % 3 ? random(0, 40) : random(-9, 999))),
  );
  const allowed = lists.filter((values) => !checkInput?.(values)).slice(0, CASES);
  return build(slug, code, allowed.map((values) => ({ args: [[...values]], steps: createSteps(values, code) })));
}

function searched() {
  const { code } = loadSearchContent();
  const random = createRandom(12);
  const inputs = Array.from({ length: CASES }, () => {
    const values = Array.from({ length: random(1, 12) }, () => random(-9, 20)).sort((a, b) => a - b);
    const target = random(0, 1) ? values[random(0, values.length - 1)] : random(-12, 23);
    return { args: [values, target], steps: createBinarySearchSteps(values, target, code) };
  });
  return build("binary-search", code, inputs);
}

// A number adds it, "remove" and "peek" return one. Never on an empty structure.
function structured(name: StructureName) {
  const { code } = loadStructureContent(name);
  const random = createRandom(13);
  const [add, remove] = name === "stack" ? ["push", "pop"] : ["enqueue", "dequeue"];
  const inputs = Array.from({ length: CASES }, () => {
    let state = { ...createState(name, code), items: [] as { id: number; value: number }[] };
    const steps: Step[] = [state];
    const actions = Array.from({ length: 12 }, () => {
      const kind = state.items.length === 0 || random(0, 1) ? "add" : random(0, 2) ? "remove" : "peek";
      const value = random(-9, 99);
      state = applyAction(name, state, kind === "add" ? { type: kind, value } : { type: kind }, code);
      steps.push(state);
      return kind === "add" ? String(value) : kind;
    });
    return { args: [actions], steps };
  });
  return build(
    name,
    code,
    inputs,
    `(actions) => { const it = new ${code[0].split(" ")[1]}(); return actions.flatMap((action) =>
      action === "remove" ? [it.${remove}()] : action === "peek" ? [it.peek()] : (it.${add}(Number(action)), [])); }`,
  );
}

// Actions are ["insert", index, value] and ["delete", index, 0], written as numbers: 1 or 0 first.
function linked() {
  const random = createRandom(14);
  const { code } = loadLinkedListContent();
  const methods = readMethods(code);
  const inputs = Array.from({ length: CASES }, () => {
    let list: { id: number; value: number }[] = [];
    let id = 0;
    const steps: Step[] = [];
    const actions = Array.from({ length: 10 }, () => {
      if (list.length < 2 || random(0, 2)) {
        const [index, value] = [random(0, list.length), random(-9, 99)];
        steps.push(...insertSteps(list, index, value, methods));
        list = list.toSpliced(index, 0, { id: id++, value });
        return [1, index, value];
      }
      const index = random(0, list.length - 1);
      steps.push(...deleteSteps(list, index, methods).map((step) => ({ ...step, line: step.line + methods.delete.section.firstLine - 1 })));
      list = list.toSpliced(index, 1);
      return [0, index, 0];
    });
    return { args: [actions], steps };
  });
  return build(
    "linked-list",
    code,
    inputs,
    `class LinkedList { head = null; \${code} }
     return (actions) => {
       const list = new LinkedList();
       for (const [isInsert, index, value] of actions) isInsert ? list.insert(index, value) : list.delete(index);
       const values = [];
       for (let node = list.head; node; node = node.next) values.push(node.value);
       return values;
     };`,
  );
}

export const shownLessons = (): ShownLesson[] => [
  ...Object.entries(allTraceLessons()).map(([slug, lesson]) => traced(slug, lesson)),
  ...(Object.keys(sortAlgorithms) as SortSlug[]).map(sorted),
  searched(),
  structured("stack"),
  structured("queue"),
  linked(),
];
