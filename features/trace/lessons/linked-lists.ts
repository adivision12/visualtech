import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers } from "../lesson.ts";

type ListNode = { value: number; next: ListNode | null };

function toList(values: number[], cycleTo = -1) {
  const nodes = values.map((value): ListNode => ({ value, next: null }));
  nodes.forEach((node, i) => (node.next = nodes[i + 1] ?? null));
  if (nodes.length && cycleTo >= 0) nodes.at(-1)!.next = nodes[cycleTo];
  return nodes[0] ?? null;
}

function toValues(list: unknown) {
  const values: number[] = [];
  for (let node = list as ListNode | null; node; node = node.next) values.push(node.value);
  return values;
}

// Every node points to the one after it.
const arrows = (count: number): (number | null)[] => Array.from({ length: count }, (_, i) => i + 1);

export const linkedLists = {
  "reverse-linked-list": lesson({
    input: { values: numbers("List", { max: 6 }) },
    harness: { args: ({ values }) => [toList(values)], result: toValues },
    run({ values }, step) {
      const links = arrows(values.length);
      const last = values.length - 1;
      const cells = [...values, "null"];
      step("let current", "Start at the head", "There is no node before it yet.", [{ cells, look: "nodes" as const, links, pointers: { current: 0 } }], { previous: null, current: values[0] });
      values.forEach((value, i) => {
        links[i] = i > 0 ? i - 1 : null;
        step("current.next = previous", i === 0 ? `${value} points to nothing` : `${value} points back to ${values[i - 1]}`, i === last ? "This was the last arrow to turn." : `We saved ${values[i + 1]} first, so the rest is not lost.`, [{ cells, look: "nodes" as const, links, active: [i], done: values.map((_, k) => k).slice(0, i), pointers: { current: i } }], { previous: i ? values[i - 1] : null, current: value }, ask(`Where should ${value} point now?`, [i === last ? "To nothing" : `To ${values[i + 1]}`, i > 0 ? `To ${values[i - 1]}` : "To nothing"], i > 0 ? `To ${values[i - 1]}` : "To nothing"));
      });
      step("return previous", `The new head is ${values[last]}`, "Follow the arrows from right to left to read the reversed list.", [{ cells, look: "nodes" as const, links, done: values.map((_, i) => i), pointers: { head: last } }], { previous: values[last], current: null });
      return values.toReversed();
    },
  }),

  "middle-of-linked-list": lesson({
    input: { values: numbers("List", { max: 7 }) },
    harness: { args: ({ values }) => [toList(values)] },
    run({ values }, step) {
      const n = values.length;
      const cells = [...values, "null"];
      let slow = 0;
      let fast = 0;
      step("let fast", "Both start at the head", "They will move at different speeds.", [{ cells, look: "nodes" as const, links: arrows(n), pointers: { slow, fast } }], { slow: values[slow], fast: values[fast] });
      while (fast < n && fast + 1 < n) {
        slow++;
        fast += 2;
        step("fast = fast.next.next", `Slow at ${values[slow]}, fast at ${fast < n ? values[fast] : "null"}`, "Slow moved one step and fast moved two.", [{ cells, look: "nodes" as const, links: arrows(n), active: [slow], pointers: { slow, fast } }], { slow: values[slow], fast: values[fast] ?? null }, ask(`Fast is at ${values[fast - 2]}. Where does it go next?`, [fast - 1, fast, fast + 1].filter((at) => at <= n).map((at) => String(values[at] ?? "null")), values[fast] ?? "null"));
      }
      step("return slow.value", `The middle is ${values[slow]}`, n % 2 ? "Fast reached the last node." : "With an even count, this gives the second of the two middle nodes.", [{ cells, look: "nodes" as const, links: arrows(n), done: [slow], pointers: { slow } }], { slow: values[slow] }, ask("Fast cannot go on. Which node is the middle?", [values[slow - 1], values[slow], values[slow + 1]].filter((value) => value !== undefined), values[slow]));
      return values[slow];
    },
  }),

  "linked-list-cycle": lesson({
    input: { values: numbers("List", { max: 7 }), loop: number("Last node points to index (-1 for no loop)", { min: -1, max: 6 }) },
    check: ({ values, loop }) => (loop >= values.length ? `The last index is ${values.length - 1}.` : undefined),
    harness: { args: ({ values, loop }) => [toList(values, loop)] },
    run({ values, loop }, step) {
      const n = values.length;
      const cells = loop < 0 ? [...values, "null"] : values;
      const next = (i: number) => (i < n - 1 ? i + 1 : loop < 0 ? n : loop);
      const links = values.map((_, i) => next(i));
      let slow = 0;
      let fast = 0;
      step("let fast", "Both start at the head", loop < 0 ? "The last node points to null." : `The last node points back to index ${loop}.`, [{ cells, look: "nodes" as const, links, pointers: { slow, fast } }], { slow, fast });
      while (fast < n && next(fast) < n) {
        const before = `Slow is at index ${slow} and fast at ${fast}`;
        slow = next(slow);
        fast = next(next(fast));
        const met = slow === fast;
        step(met ? "slow === fast" : "fast = fast.next.next", met ? "They meet" : `Slow at index ${slow}, fast at ${fast < n ? `index ${fast}` : "null"}`, met ? "Fast went round and caught slow, so there is a loop." : "Slow moved one step and fast moved two.", [{ cells, look: "nodes" as const, links, [met ? "done" : "active"]: [slow], pointers: { slow, fast } }], { slow, fast }, ask(`${before}. Do they meet after the next move?`, ["Yes", "No"], met ? "Yes" : "No"));
        if (met) return true;
      }
      step("return false", "No loop", "Fast reached the end of the list.", [{ cells, look: "nodes" as const, links }], { slow, fast });
      return false;
    },
  }),

  "merge-sorted-lists": lesson({
    input: { first: numbers("First sorted list", { sorted: true, max: 4 }), second: numbers("Second sorted list", { sorted: true, max: 4 }) },
    harness: { args: ({ first, second }) => [toList(first), toList(second)], result: toValues },
    run({ first, second }, step) {
      const merged: number[] = [];
      let i = 0;
      let j = 0;
      const rows = (one: number[], two: number[], fresh = 1) => [
        { title: "First list", cells: first, look: "nodes" as const, links: arrows(first.length - 1), active: one, range: [i, first.length] as [number, number] },
        { title: "Second list", cells: second, look: "nodes" as const, links: arrows(second.length - 1), active: two, range: [j, second.length] as [number, number] },
        { title: "Result", cells: merged, look: "nodes" as const, links: arrows(merged.length - 1), done: merged.map((_, k) => k).slice(merged.length - fresh) },
      ];
      step("let tail", "The result starts empty", "Compare the two fronts to choose its first node.", rows([], [], 0));
      while (i < first.length && j < second.length) {
        const a = first[i];
        const b = second[j];
        const takeFirst = a <= b;
        merged.push(takeFirst ? a : b);
        const shown = rows(takeFirst ? [i] : [], takeFirst ? [] : [j]);
        step(takeFirst ? "tail.next = a;" : "tail.next = b;", `${a} ${takeFirst ? "≤" : ">"} ${b}, take ${merged.at(-1)}`, `It comes from the ${takeFirst ? "first" : "second"} list.`, shown, { a, b }, ask(`The fronts are ${a} and ${b}. Which one comes next?`, [a, b], takeFirst ? a : b));
        if (takeFirst) i++;
        else j++;
      }
      const rest = [...first.slice(i), ...second.slice(j)];
      merged.push(...rest);
      i = first.length;
      j = second.length;
      step("tail.next = a ?? b", `Attach the rest: ${rest.join(", ")}`, "The other list is empty and these are already in order.", rows([], [], rest.length));
      return merged;
    },
  }),
};
