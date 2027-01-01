import { ask } from "../../../lib/questions.ts";
import { checkNode, countNodes, graphRow, toNeighbours, toWeighted } from "../graph.ts";
import { edges, lesson, number, words } from "../lesson.ts";

const list = (title: string, cells: (number | string)[], done: number[] = []) => ({ title, cells, small: true, done });

const names = (nodes: number[]) => (nodes.length < 2 ? nodes.join("") : `${nodes.slice(0, -1).join(", ")} and ${nodes.at(-1)}`);

export const graphs = {
  "breadth-first-search": lesson({
    input: { graph: edges("Connections"), start: number("Start node", { min: 0, max: 7 }) },
    check: ({ graph, start }) => checkNode(graph, start),
    harness: { args: ({ graph, start }) => [toNeighbours(graph), start] },
    run({ graph, start }, step) {
      const neighbours = toNeighbours(graph);
      const distance = neighbours.map((): number | null => null);
      const queue = [start];
      const order: number[] = [];
      const ways: number[][] = [];
      distance[start] = 0;
      const show = (marks: Parameters<typeof graphRow>[1], fresh: number[] = []) => [
        graphRow(graph, { done: order, badges: distance.map((d) => (d === null ? null : String(d))), good: ways, ...marks }),
        list("Queue", queue, fresh),
        list("Order", order),
      ];
      step("const queue", `Start at ${start}`, "It is 0 steps away from itself.", show({ active: [start] }), { start });
      while (queue.length > 0) {
        const node = queue.shift()!;
        order.push(node);
        step("queue.shift()", `Take ${node} from the queue`, `It is ${distance[node]} ${distance[node] === 1 ? "step" : "steps"} away from the start.`, show({ active: [node] }), { node }, ask("Which node leaves the queue next?", [node, ...queue.slice(-2)], node));
        const fresh = neighbours[node].filter((next) => distance[next] === null);
        if (fresh.length === 0) {
          step("if (seen.has(next))", `Nothing new at ${node}`, neighbours[node].length ? "All its neighbours were seen before." : "It has no neighbours.", show({ active: [node] }), { node });
          continue;
        }
        for (const next of fresh) {
          distance[next] = distance[node]! + 1;
          queue.push(next);
        }
        const path = fresh.map((next) => [node, next]);
        step("queue.push(next)", `Add ${names(fresh)}`, `New neighbours of ${node}, so they are ${distance[fresh[0]]} ${distance[fresh[0]] === 1 ? "step" : "steps"} away.`, show({ active: fresh, path }, queue.map((_, i) => i).slice(-fresh.length)), { node });
        ways.push(...path);
      }
      step("return order", "The queue is empty", order.length === neighbours.length ? "Every node was reached." : "The nodes without a label cannot be reached from here.", show({ focus: [order.at(-1)!] }));
      return order;
    },
  }),

  "depth-first-search": lesson({
    input: { graph: edges("Connections"), start: number("Start node", { min: 0, max: 7 }) },
    check: ({ graph, start }) => checkNode(graph, start),
    harness: { args: ({ graph, start }) => [toNeighbours(graph), start] },
    run({ graph, start }, step) {
      const neighbours = toNeighbours(graph);
      const seen = new Set<number>();
      const order: number[] = [];
      const finished: number[] = [];
      const way: number[] = [];
      const steps = () => way.slice(1).map((node, i) => [way[i], node]);
      const show = (marks: Parameters<typeof graphRow>[1]) => [
        graphRow(graph, { done: finished, path: steps(), ...marks }),
        { ...list("Way back", way), look: "stack" as const },
        list("Order", order),
      ];
      const visit = (node: number) => {
        way.push(node);
        seen.add(node);
        order.push(node);
        const next = neighbours[node].find((other) => !seen.has(other));
        step("order.push(node)", `Visit ${node}`, next === undefined ? "All its neighbours were seen, so this is a dead end." : `${next} was not seen yet, so go there next.`, show({ active: [node] }), { node }, way.length < 2 ? undefined : ask(`We arrive at ${node}. What comes after that?`, ["Go deeper", "Go back"], next === undefined ? "Go back" : "Go deeper"));
        for (const other of neighbours[node]) if (!seen.has(other)) visit(other);
        way.pop();
        finished.push(node);
        const back = way.at(-1);
        if (back === undefined) return;
        const left = neighbours[back].filter((other) => !seen.has(other));
        step("if (!seen.has(next))", `Go back to ${back}`, left.length ? `It still has a new neighbour: ${left[0]}.` : `Everything next to ${back} was seen too.`, show({ active: [back] }), { node: back });
      };
      visit(start);
      step("return order", `Back at ${start}, all done`, order.length === neighbours.length ? "Every node was reached." : "The other nodes cannot be reached from here.", show({ focus: [start] }));
      return order;
    },
  }),

  "number-of-islands": lesson({
    input: { grid: words("Map, row by row (1 is land, 0 is water)", { allowed: "01", max: 5 }) },
    check: ({ grid }) => (grid.some((row) => row.length !== grid[0].length) ? `Make every row as long as the first one, which has ${grid[0].length}.` : undefined),
    harness: { args: ({ grid }) => [grid.map((row) => [...row])] },
    run({ grid }, step) {
      const columns = grid[0].length;
      const cells = grid.flatMap((row) => [...row]);
      const found: number[] = [];
      let islands = 0;
      const show = (marks: object) => [{ title: "Map", columns, cells: cells.map((cell, i) => (cell === "0" ? "~" : found.includes(i) ? "✓" : "1")), done: found, ...marks }];
      const isNew = (row: number, column: number) => row >= 0 && row < grid.length && column >= 0 && column < columns && cells[row * columns + column] === "1" && !found.includes(row * columns + column);
      const sink = (row: number, column: number) => {
        if (!isNew(row, column)) return;
        const at = row * columns + column;
        found.push(at);
        const around = [[row + 1, column], [row - 1, column], [row, column + 1], [row, column - 1]].filter(([r, c]) => isNew(r, c));
        step('grid[row][column] = "0"', `Mark row ${row}, column ${column}`, around.length ? "There is more land beside it, so walk on." : "No new land beside it.", show({ active: [at] }), { islands, row, column }, ask(`We mark row ${row}, column ${column}. Is there new land beside it?`, ["Yes", "No"], around.length ? "Yes" : "No"));
        around.forEach(([r, c]) => sink(r, c));
      };
      step("let islands", "Look for land", "Go through the map row by row.", show({}), { islands });
      cells.forEach((cell, at) => {
        const row = Math.floor(at / columns);
        const column = at % columns;
        if (cell !== "1" || found.includes(at)) return;
        islands++;
        step("islands++", `Island number ${islands}`, "This land was not marked, so it belongs to a new island.", show({ active: [at] }), { islands, row, column });
        sink(row, column);
      });
      step("return islands", islands === 1 ? "There is 1 island" : `There are ${islands} islands`, "Every square of land is marked.", show({ focus: found.slice(-1) }), { islands });
      return islands;
    },
  }),

  "bipartite-check": lesson({
    input: { graph: edges("Who cannot be together") },
    harness: { args: ({ graph }) => [toNeighbours(graph)] },
    run({ graph }, step) {
      const neighbours = toNeighbours(graph);
      const team = neighbours.map((): number | null => null);
      const teamName = (node: number) => (team[node] === 0 ? "yellow" : "green");
      const membersOf = (which: number) => team.flatMap((value, node) => (value === which ? [node] : []));
      const show = (focus: number[], path: number[][] = []) => [graphRow(graph, { active: membersOf(0), done: membersOf(1), focus, path })];
      for (let start = 0; start < neighbours.length; start++) {
        if (team[start] !== null) continue;
        team[start] = 0;
        step("team[start] = 0", `${start} goes to team yellow`, start === 0 ? "The first team is a free choice." : "Nothing connects it to the others so far, so the choice is free.", show([start]), { start });
        const queue = [start];
        while (queue.length > 0) {
          const node = queue.shift()!;
          const enemy = neighbours[node].find((next) => team[next] === team[node]);
          if (enemy !== undefined) {
            step("return false", `${node} and ${enemy} are both ${teamName(node)}`, "They are neighbours, so two teams are not enough.", show([node, enemy], [[node, enemy]]), { node, next: enemy });
            return false;
          }
          const fresh = neighbours[node].filter((next) => team[next] === null);
          if (fresh.length === 0) {
            if (neighbours[node].length) step("if (team[next] !== null)", `${node} is fine`, "All its neighbours are in the other team already.", show([node], neighbours[node].map((next) => [node, next])), { node });
            continue;
          }
          for (const next of fresh) {
            team[next] = 1 - team[node]!;
            queue.push(next);
          }
          step("team[next] = 1 - team[node]", `${names(fresh)} ${fresh.length === 1 ? "goes" : "go"} to team ${teamName(fresh[0])}`, `${node} is ${teamName(node)}, so its neighbours cannot be.`, show(fresh, fresh.map((next) => [node, next])), { node }, ask(`${node} is ${teamName(node)}. Which team for ${names(fresh)}?`, ["Yellow", "Green"], teamName(node) === "yellow" ? "Green" : "Yellow"));
        }
      }
      step("return true", "Two teams are enough", "No line connects two nodes of the same colour.", show([0]));
      return true;
    },
  }),

  "topological-sort": lesson({
    input: { graph: edges("Tasks (0-1 means 0 comes before 1)") },
    harness: { args: ({ graph }) => [toNeighbours(graph, true)] },
    run({ graph }, step) {
      const nexts = toNeighbours(graph, true);
      const waiting = nexts.map(() => 0);
      graph.forEach(([, to]) => waiting[to]++);
      const ready = waiting.flatMap((count, node) => (count === 0 ? [node] : []));
      const order: number[] = [];
      const show = (marks: Parameters<typeof graphRow>[1], fresh: number[] = []) => [
        graphRow(graph, { directed: true, done: order, badges: waiting.map((count, node) => (order.includes(node) ? null : String(count))), ...marks }),
        list("Ready", ready, fresh),
        list("Order", order),
      ];
      step("if (waiting[node] === 0)", ready.length ? `${names(ready)} ${ready.length === 1 ? "is" : "are"} ready` : "Nothing is ready", ready.length ? "A label of 0 means it waits for nothing." : "Every task waits for another one.", show({ active: ready }));
      while (ready.length > 0) {
        const task = ready.shift()!;
        order.push(task);
        step("order.push(task)", `Do task ${task}`, nexts[task].length ? `${names(nexts[task])} waited for it.` : "Nothing waited for it.", show({ active: [task], path: nexts[task].map((next) => [task, next]) }), { task });
        if (nexts[task].length === 0) continue;
        const free: number[] = [];
        for (const next of nexts[task]) {
          waiting[next]--;
          if (waiting[next] === 0) free.push(next);
        }
        ready.push(...free);
        step("waiting[next]--", free.length ? `Now ${names(free)} ${free.length === 1 ? "is" : "are"} ready` : `${names(nexts[task])} must wait longer`, "Each label went down by 1, because one task before it is done.", show({ active: free, focus: free.length ? free : nexts[task], path: nexts[task].map((next) => [task, next]) }, ready.map((_, i) => i).slice(ready.length - free.length)), { task }, ask(`Task ${task} is done. Does that free a new task?`, ["Yes", "No"], free.length ? "Yes" : "No"));
      }
      const isComplete = order.length === nexts.length;
      const stuck = nexts.map((_, node) => node).filter((node) => !order.includes(node));
      step("return order.length", isComplete ? "Every task has its place" : "It cannot be done", isComplete ? "Read the order from left to right. No arrow points backwards." : `${names(stuck)} are part of a circle or wait for one, so none of them can start.`, show({ active: stuck, focus: isComplete ? order.slice(-1) : stuck }));
      return isComplete ? order : null;
    },
  }),

  dijkstra: lesson({
    input: { graph: edges("Roads", { weighted: true, max: 10 }), start: number("Start node", { min: 0, max: 7 }) },
    check: ({ graph, start }) => checkNode(graph, start),
    harness: { args: ({ graph, start }) => [toWeighted(graph), start] },
    run({ graph, start }, step) {
      const roads = toWeighted(graph);
      const distance = Array.from({ length: countNodes(graph) }, () => Infinity);
      const cameFrom = new Map<number, number>();
      const finished: number[] = [];
      distance[start] = 0;
      const show = (marks: Parameters<typeof graphRow>[1]) => [
        graphRow(graph, {
          done: finished,
          badges: distance.map((d) => (d === Infinity ? "∞" : String(d))),
          good: [...cameFrom].map(([to, from]) => [from, to]),
          ...marks,
        }),
      ];
      step("distance[start] = 0", `Start at ${start}`, "Its distance is 0. We do not know a way to the others yet.", show({ active: [start] }), { start });
      while (true) {
        const open = distance.flatMap((d, i) => (finished.includes(i) || d === Infinity ? [] : [i]));
        if (open.length === 0) break;
        const node = open.reduce((best, i) => (distance[i] < distance[best] ? i : best));
        finished.push(node);
        step("finished.add(node)", `Finish ${node} at distance ${distance[node]}`, open.length === 1 ? "It is the only one left that we can reach." : "It is the closest unfinished node, so no other way can be shorter.", show({ active: [node] }), { node, distance: distance[node] }, ask("Which node do we finish next?", [node, ...open.filter((i) => distance[i] > distance[node])].slice(0, 3), node));
        for (const [next, weight] of roads[node]) {
          if (finished.includes(next)) continue;
          const through = distance[node] + weight;
          const old = distance[next];
          const isBetter = through < old;
          if (isBetter) {
            distance[next] = through;
            cameFrom.set(next, node);
          }
          step(isBetter ? "if (through < distance[next])" : "const through", `${distance[node]} + ${weight} = ${through}${old === Infinity ? "" : isBetter ? `, less than ${old}` : `, not less than ${old}`}`, old === Infinity ? `This is the first way we know to ${next}.` : isBetter ? `Going through ${node} is a shorter way to ${next}.` : `Keep the old way to ${next}.`, show({ active: [next], path: [[node, next]] }), { node, next, through });
        }
      }
      step("return distance", "All distances are final", finished.length === distance.length ? `Follow the green roads for the shortest way from ${start}.` : `∞ means there is no way from ${start}.`, show({ focus: finished.slice(-1) }));
      return distance;
    },
  }),
};
