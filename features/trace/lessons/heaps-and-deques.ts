import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers, words } from "../lesson.ts";

export const heapsAndDeques = {
  "sliding-window-maximum": lesson({
    input: { values: numbers("Array"), size: number("Window size", { min: 1, max: 8 }) },
    check: ({ values, size }) => (size > values.length ? `The window cannot be longer than the array, which has ${values.length}.` : undefined),
    run({ values, size }, step) {
      const queue: number[] = [];
      const result: number[] = [];
      const rows = (i: number) => [
        { title: "Array", cells: values, range: [Math.max(0, i - size + 1), i] as [number, number], active: [i] },
        { title: "Candidates (front on the left)", look: "stack" as const,  cells: queue.map((q) => values[q]), done: queue.length ? [0] : [] },
        { title: "Maximums", cells: result },
      ];
      values.forEach((value, i) => {
        const notes: string[] = [];
        if (queue[0] <= i - size) notes.push(`${values[queue.shift()!]} left the window.`);
        const beaten: number[] = [];
        while (queue.length && values[queue.at(-1)!] <= value) beaten.push(values[queue.pop()!]);
        if (beaten.length) notes.push(`${beaten.join(" and ")} can never win again.`);
        queue.push(i);
        const full = i >= size - 1;
        if (full) result.push(values[queue[0]]);
        if (!notes.length) notes.push("Nothing has to leave.");
        step(full ? "result.push" : "queue.push(i)", full ? `Add ${value}, maximum ${values[queue[0]]}` : `Add ${value}`, `${notes.join(" ")}${full ? "" : " The window is not full yet."}`, rows(i), { i }, full && i > 0 ? ask(`Next is ${value}. What is the biggest in the window now?`, [values[queue[0]], value, values[i - 1]], values[queue[0]]) : undefined);
      });
      step("return result", "Done", "Each maximum was at the front of the queue when its window was complete.", [{ title: "Array", cells: values }, { title: "Candidates (front on the left)", look: "stack" as const,  cells: [] }, { title: "Maximums", cells: result, done: result.map((_, i) => i) }]);
      return result;
    },
  }),

  "largest-rectangle": lesson({
    input: { heights: numbers("Bar heights", { min: 1 }) },
    run({ heights }, step) {
      const stack: number[] = [];
      let best = 0;
      let bestAt: number[] = [];
      let bestTop = 0;
      const rows = (extra: object) => [
        { title: "Bars", look: "bars" as const,  cells: heights, ...extra },
        { title: "Waiting indexes (top on the right)", look: "stack" as const,  cells: stack },
      ];
      for (let i = 0; i <= heights.length; i++) {
        const height = heights[i] ?? 0;
        while (stack.length && heights[stack.at(-1)!] >= height) {
          const top = heights[stack.pop()!];
          const left = stack.length ? stack.at(-1)! + 1 : 0;
          const area = top * (i - left);
          const better = area > best;
          const span = Array.from({ length: i - left }, (_, k) => left + k);
          if (better) {
            best = area;
            bestAt = span;
            bestTop = top;
          }
          step("best = Math.max", `${top} high × ${i - left} wide = ${area}`, better ? "This is the biggest so far." : `Not bigger than ${best}.`, rows({ active: [left], area: [left, i - 1, top] }), { i, best }, i === heights.length || top === height ? undefined : ask(`The next bar is ${height} high. Can the waiting bar of ${top} grow over it?`, ["Yes", "No"], "No"));
        }
        stack.push(i);
        if (i < heights.length) step("stack.push(i)", `Bar ${height} waits`, "It may still grow to the right.", rows({ active: [i] }), { i, best }, stack.length < 2 ? undefined : ask(`The next bar is ${height} high. Can the waiting bar of ${heights[stack.at(-2)!]} grow over it?`, ["Yes", "No"], "Yes"));
      }
      step("return best", `The biggest is ${best}`, "The green bars hold it.", [{ title: "Bars", look: "bars" as const,  cells: heights, done: bestAt, area: [bestAt[0] ?? 0, bestAt.at(-1) ?? 0, bestTop] }, { title: "Waiting indexes (top on the right)", look: "stack" as const,  cells: [] }], { best });
      return best;
    },
  }),

  quickselect: lesson({
    input: { values: numbers("Array"), k: number("Which smallest (1 is the smallest)", { min: 1, max: 8 }) },
    check: ({ values, k }) => (k > values.length ? `There are only ${values.length} numbers.` : undefined),
    run({ values, k }, step) {
      let low = 0;
      let high = values.length - 1;
      while (true) {
        const range: [number, number] = [low, high];
        const pivot = values[high];
        step("const pivot", `Pivot is ${pivot}`, "Put smaller numbers before it.", [{ look: "bars" as const, cells: values, range, active: [high] }], { k, low, high, pivot });
        let i = low;
        for (let j = low; j < high; j++) {
          if (values[j] < pivot) {
            [values[i], values[j]] = [values[j], values[i]];
            i++;
          }
        }
        [values[i], values[high]] = [values[high], values[i]];
        step("return i;", `${pivot} is number ${i + 1}`, `${i} number${i === 1 ? " comes" : "s come"} before it, so index ${i} is its final place.`, [{ look: "bars" as const, cells: values, range, done: [i] }], { k, low, high, pivot });
        if (i === k - 1) {
          step("p === k - 1", `The answer is ${pivot}`, "This is the place we were looking for.", [{ look: "bars" as const, cells: values, done: [i] }], { k }, ask(`${pivot} is number ${i + 1} and we need number ${k}. Where next?`, ["Left", "Done", "Right"], "Done"));
          return pivot;
        }
        const right = i < k - 1;
        if (right) low = i + 1;
        else high = i - 1;
        step(right ? "low = p + 1" : "high = p - 1", `Go ${right ? "right" : "left"}`, `Place ${k} is on that side. The other side is not needed.`, [{ look: "bars" as const, cells: values, range: [low, high] }], { k, low, high }, ask(`${pivot} is number ${i + 1} and we need number ${k}. Where next?`, ["Left", "Done", "Right"], right ? "Right" : "Left"));
      }
    },
  }),

  "next-permutation": lesson({
    input: { values: numbers("Array", { max: 7 }) },
    run({ values }, step) {
      const n = values.length;
      let i = n - 2;
      while (i >= 0 && values[i] >= values[i + 1]) i--;
      const tail = values.map((_, k) => k).slice(i + 1);
      step("i >= 0 && values[i]", i >= 0 ? `${values[i]} < ${values[i + 1]}, stop here` : "Falling all the way", i >= 0 ? "Everything after it only goes down, so it cannot get any bigger." : "This is already the biggest order.", [{ cells: values, active: i >= 0 ? [i] : [], done: tail }], { i });
      if (i >= 0) {
        let j = n - 1;
        while (values[j] <= values[i]) j--;
        step("values[j] <= values[i]", `${values[j]} is a little bigger`, `It is the smallest number after ${values[i]} that is still bigger.`, [{ cells: values, active: [i, j] }], { i, j }, ask(`Which number should take the place of ${values[i]}?`, [values[j], values[i + 1], values[n - 1]], values[j]));
        [values[i], values[j]] = [values[j], values[i]];
        step("[values[i], values[j]]", `Swap ${values[j]} and ${values[i]}`, "The order is now bigger, but the end is not as small as it could be.", [{ cells: values, active: [i, j] }], { i, j });
      }
      values.push(...values.splice(i + 1).reverse());
      step("reverse()", "Reverse the end", "It was falling, so reversing makes it rise. That is the smallest order it can have.", [{ cells: values, active: tail }], { i });
      step("return values", values.join(" "), i >= 0 ? "This is the next bigger order." : "After the biggest order, it starts again with the smallest.", [{ cells: values, done: values.map((_, k) => k) }]);
      return values;
    },
  }),

  "lru-cache": lesson({
    input: { capacity: number("Places in the cache", { min: 1, max: 5 }), requests: words("Requests", { max: 9 }) },
    harness: {
      call: "(capacity, requests) => { const cache = new LruCache(capacity); return requests.map((key) => cache.use(key)); }",
    },
    run({ capacity, requests }, step) {
      const items: string[] = [];
      const hits: boolean[] = [];
      requests.forEach((key, i) => {
        const at = items.indexOf(key);
        const hit = at >= 0;
        const oldest = [...items];
        let removed: string | undefined;
        if (hit) items.splice(at, 1);
        else if (items.length === capacity) removed = items.shift();
        items.push(key);
        hits.push(hit);
        step(hit ? "if (hit)" : removed ? "this.items.delete(oldest)" : "this.items.set", hit ? `${key} is a hit` : removed ? `${key} is a miss, ${removed} leaves` : `${key} is a miss`, hit ? "It was in the cache. Move it to the newest end." : removed ? `The cache was full, and ${removed} was not used for the longest time.` : "There is still room, so store it.", [
          { title: "Requests", cells: requests, active: [i] },
          { title: "Cache (oldest on the left)", look: "stack" as const,  cells: items, [hit ? "done" : "active"]: [items.length - 1] },
        ], { hits: hits.filter(Boolean).length, misses: hits.filter((h) => !h).length }, removed && oldest.length > 1 ? ask(`${key} is not in the cache, and the cache is full. Who leaves?`, oldest.slice(-3).includes(removed) ? oldest : [removed, ...oldest.slice(-2)], removed) : ask(`Next is ${key}. Is it in the cache?`, ["Yes", "No"], hit ? "Yes" : "No"));
      });
      return hits;
    },
  }),
};
