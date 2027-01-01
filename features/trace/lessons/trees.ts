import { ask } from "../../../lib/questions.ts";
import { lesson, number, numbers, tree } from "../lesson.ts";
import { addToSearchTree, checkSearchTree, fromTree, listNodes, toSearchTree, toTree, treeRow, type TreeNode } from "../tree.ts";

const list = (title: string, cells: (number | string)[], done: number[] = []) => ({ title, cells, small: true, done });

export const trees = {
  "tree-traversals": lesson({
    input: { root: tree("Tree", { max: 7 }) },
    harness: { args: ({ root }) => [toTree(root)] },
    run({ root }, step) {
      const top = toTree(root);
      const preorder: number[] = [];
      const inorder: number[] = [];
      const postorder: number[] = [];
      const finished: TreeNode[] = [];
      const show = (path: TreeNode[], which: number) => {
        const lists = [preorder, inorder, postorder];
        return [
          treeRow(top, { active: path.slice(-1), done: finished, path }),
          ...["Preorder", "Inorder", "Postorder"].map((title, i) => list(title, lists[i], i === which ? [lists[i].length - 1] : [])),
        ];
      };
      const visit = (node: TreeNode, above: TreeNode[]) => {
        const path = [...above, node];
        preorder.push(node.value);
        step("preorder.push", `Arrive at ${node.value}`, "Preorder writes it down now, before looking at either side.", show(path, 0), { node: node.value }, ask("Which node do we enter next?", [above.at(-1)?.left, above.at(-1)?.right, above.at(-1)].flatMap((other) => (other ? [other.value] : [])), node.value));
        if (node.left) visit(node.left, path);
        inorder.push(node.value);
        step("inorder.push", `${node.value}: left side done`, node.left ? "Inorder writes it down now, between the two sides." : "There is nothing on the left, so inorder writes it down now.", show(path, 1), { node: node.value });
        if (node.right) visit(node.right, path);
        postorder.push(node.value);
        step("postorder.push", `${node.value}: both sides done`, "Postorder writes it down now, just before going back up.", show(path, 2), { node: node.value });
        finished.push(node);
      };
      visit(top, []);
      return { preorder, inorder, postorder };
    },
  }),

  "level-order-traversal": lesson({
    input: { root: tree("Tree") },
    harness: { args: ({ root }) => [toTree(root)] },
    run({ root }, step) {
      const top = toTree(root);
      const levels: number[][] = [];
      const finished: TreeNode[] = [];
      let queue = [top];
      const show = (marks: Parameters<typeof treeRow>[1], next: TreeNode[]) => [
        treeRow(top, { done: finished, ...marks }),
        list("Next level", next.map(({ value }) => value)),
        { title: "Levels so far", look: "chips" as const, cells: levels.map((level) => level.join(" ")) },
      ];
      step("let queue", `Start with ${top.value}`, "The first level is only the root.", show({ active: [top] }, []), { level: 1 });
      while (queue.length > 0) {
        const next: TreeNode[] = [];
        for (const node of queue) {
          const children = [node.left, node.right].filter((child) => child !== null);
          next.push(...children);
          const names = children.map(({ value }) => value).join(" and ");
          step(node.right || !node.left ? "if (node.right)" : "if (node.left)", names ? `${node.value} brings ${names}` : `${node.value} has no children`, names ? "They wait until this level is finished." : "Nothing to add to the next level.", show({ active: [node], path: children }, next), { level: levels.length + 1, node: node.value }, ask("Level by level: which node comes next?", [node, queue.at(-1)!, ...next.slice(0, 1)].map(({ value }) => value), node.value));
        }
        levels.push(queue.map(({ value }) => value));
        finished.push(...queue);
        step("levels.push", `Level ${levels.length} is done: ${levels.at(-1)!.join(", ")}`, next.length ? "The waiting children are the next level." : "Nobody is waiting, so this was the last level.", show({ focus: queue }, next), { level: levels.length });
        queue = next;
      }
      return levels;
    },
  }),

  "tree-height": lesson({
    input: { root: tree("Tree") },
    harness: { args: ({ root }) => [toTree(root)] },
    run({ root }, step) {
      const top = toTree(root);
      const heights = new Map<TreeNode, string>();
      const finished: TreeNode[] = [];
      const visit = (node: TreeNode, above: TreeNode[]): number => {
        const path = [...above, node];
        const isLeaf = !node.left && !node.right;
        step("const left", `${node.value} asks its children`, isLeaf ? "Both places below are empty, so both answers are 0." : "It has to wait for their answers.", [treeRow(top, { active: [node], done: finished, path, badges: heights })], { node: node.value });
        const left = node.left ? visit(node.left, path) : 0;
        const right = node.right ? visit(node.right, path) : 0;
        const height = 1 + Math.max(left, right);
        heights.set(node, String(height));
        finished.push(node);
        step("return 1 +", `1 + max(${left}, ${right}) = ${height}`, `Node ${node.value} has height ${height}${above.length ? ` and tells its parent, ${above.at(-1)!.value}.` : ". It is the root, so this is the answer."}`, [treeRow(top, { done: finished, focus: [node], path: above, badges: heights })], { node: node.value, left, right }, ask(`The sides of ${node.value} have heights ${left} and ${right}. What is its own height?`, [height, left + right + 1, Math.max(left, right)], height));
        return height;
      };
      return visit(top, []);
    },
  }),

  "invert-tree": lesson({
    input: { root: tree("Tree") },
    harness: { args: ({ root }) => [toTree(root)], result: (output) => fromTree(output as TreeNode) },
    run({ root }, step) {
      const top = toTree(root);
      const finished: TreeNode[] = [];
      const visit = (node: TreeNode) => {
        const children = [node.left, node.right].filter((child) => child !== null);
        if (children.length === 0) {
          finished.push(node);
          step("if (node === null)", `${node.value} has no children`, "Both places below are empty, so there is nothing to swap.", [treeRow(top, { done: finished, focus: [node] })], { node: node.value });
          return;
        }
        step("const left", `Swap the children of ${node.value}`, children.length === 2 ? `${children[0].value} and ${children[1].value} change places, with everything below them.` : `${children[0].value} moves to the other side.`, [treeRow(top, { active: children, done: finished, path: children })], { node: node.value });
        [node.left, node.right] = [node.right, node.left];
        finished.push(node);
        step("node.right = left", `${node.value} is done`, "Its two sides are swapped. Now each side does the same inside.", [treeRow(top, { active: children, done: finished, focus: [node], path: children })], { node: node.value });
        if (node.left) visit(node.left);
        if (node.right) visit(node.right);
      };
      visit(top);
      return fromTree(top);
    },
  }),

  "search-tree-find": lesson({
    input: { values: numbers("Numbers, in the order they were added", { max: 10 }), target: number("Number to find", { min: -99 }) },
    check: ({ values }) => checkSearchTree(values),
    harness: { args: ({ values, target }) => [toSearchTree(values), target] },
    run({ values, target }, step) {
      const top = toSearchTree(values);
      const out: TreeNode[] = [];
      const path: TreeNode[] = [];
      let node: TreeNode | null = top;
      step("let node = root", `Find ${target}`, "Start at the root.", [treeRow(top, { active: [top] })], { target, node: top.value });
      while (node) {
        path.push(node);
        if (target === node.value) {
          step("return true", `Found ${target}`, `It took ${path.length} ${path.length === 1 ? "comparison" : "comparisons"} in a tree of ${values.length}.`, [treeRow(top, { done: [node], out, good: path })], { target, node: node.value });
          return true;
        }
        const smaller: boolean = target < node.value;
        const next: TreeNode | null = smaller ? node.left : node.right;
        out.push(node, ...listNodes(smaller ? node.right : node.left));
        const away = smaller ? "Everything on the right is even bigger, so ignore it." : "Everything on the left is even smaller, so ignore it.";
        step(smaller ? "node = node.left" : "node = node.right", `${target} ${smaller ? "<" : ">"} ${node.value}, go ${smaller ? "left" : "right"}`, away, [treeRow(top, { active: [node], out: out.filter((other) => other !== node), path: next ? [...path, next] : path })], { target, node: node.value }, ask(`We need ${target} and this node is ${node.value}. Where next?`, ["Left", "Right"], smaller ? "Left" : "Right"));
        node = next;
      }
      step("return false", `${target} is not here`, "This place is empty. If the number existed, it would have to be here.", [treeRow(top, { out, path, focus: path.slice(-1) })], { target, node: null });
      return false;
    },
  }),

  "search-tree-insert": lesson({
    input: { values: numbers("Numbers already in the tree", { max: 9 }), value: number("Number to add", { min: -99 }) },
    check: ({ values, value }) => checkSearchTree(values) ?? (values.includes(value) ? `${value} is already in the tree.` : checkSearchTree([...values, value])),
    harness: { args: ({ values, value }) => [toSearchTree(values), value], result: (output) => fromTree(output as TreeNode) },
    run({ values, value }, step) {
      const top = toSearchTree(values);
      const added = addToSearchTree(top, value, values.length);
      const path: TreeNode[] = [];
      const show = (marks: Parameters<typeof treeRow>[1]) => [treeRow(top, { hidden: added, ...marks }), { ...list("New number", [value]), active: [0], done: [] }];
      step("let node = root", `Add ${value}`, "Start at the root and look for its place.", show({ focus: [top] }), { value, node: top.value });
      let node = top;
      while (node !== added) {
        path.push(node);
        const side = value < node.value ? "left" : "right";
        const next = node[side]!;
        const isFree = next === added;
        step(isFree ? "if (node[side] === null)" : "node = node[side]", `${value} ${side === "left" ? "<" : ">"} ${node.value}, go ${side}`, isFree ? "This place is empty, so the new number belongs here." : `There is already a ${next.value}, so compare again there.`, show({ active: [node], path: [...path, next] }), { value, node: node.value, side }, ask(`Compare ${value} with ${node.value}. Where does it go?`, ["Left", "Right"], side === "left" ? "Left" : "Right"));
        node = next;
      }
      step("node[side] = added", `${value} has its place`, "Every node still has smaller numbers on its left and bigger ones on its right.", show({ hidden: undefined, done: [added], good: [...path, added] }), { value });
      return fromTree(top);
    },
  }),

  "validate-search-tree": lesson({
    input: { root: tree("Tree") },
    harness: { args: ({ root }) => [toTree(root)] },
    run({ root }, step) {
      const top = toTree(root);
      const fine: TreeNode[] = [];
      const visit = (node: TreeNode, above: TreeNode[], low: number | null, high: number | null): boolean => {
        const path = [...above, node];
        const { value } = node;
        const tooSmall = low !== null && value <= low;
        const tooBig = high !== null && value >= high;
        const limits = low === null && high === null ? "no limits" : [low !== null && `more than ${low}`, high !== null && `less than ${high}`].filter(Boolean).join(" and ");
        const range = new Map([[node, `${low === null ? "" : `${low} <`} ? ${high === null ? "" : `< ${high}`}`.trim()]]);
        const badges = low === null && high === null ? undefined : range;
        if (tooSmall || tooBig) {
          const limit = tooSmall ? low : high;
          step("return false", `${value} is not ${tooSmall ? "more" : "less"} than ${limit}`, `Its place is on the ${tooSmall ? "right" : "left"} side of ${limit}, so this is not a search tree.`, [treeRow(top, { active: [node], done: fine, path, badges })], { value, low, high }, ask(`Next is ${value}. Is it in a correct place?`, ["Yes", "No"], "No"));
          return false;
        }
        fine.push(node);
        step("if (node.value", node === top ? `${value} is the root` : `${value} is fine`, node === top ? "It has no limits, but it sets one for each side." : `It has to be ${limits}, and it is.`, [treeRow(top, { active: [node], done: fine, path, badges })], { value, low, high }, node === top ? undefined : ask(`Next is ${value}. Is it in a correct place?`, ["Yes", "No"], "Yes"));
        return (!node.left || visit(node.left, path, low, value)) && (!node.right || visit(node.right, path, value, high));
      };
      const answer = visit(top, [], null, null);
      if (answer) step("if (node === null)", "It is a search tree", "Every node is inside its limits.", [treeRow(top, { done: fine, focus: [top] })]);
      return answer;
    },
  }),
};
