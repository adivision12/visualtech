import {
  parse,
  type AnonymousFunctionDeclaration,
  type AnyNode,
  type ArrowFunctionExpression,
  type Expression,
  type FunctionDeclaration,
  type FunctionExpression,
  type Program,
} from "acorn";

// Rewrites a learner's code, so that it reports what it does while it runs. The code itself
// behaves as before. Each statement first calls `$vt.step`, each condition goes through
// `$vt.test`, and so on. `recorder.ts` holds the functions that are called.

type FunctionNode = FunctionDeclaration | AnonymousFunctionDeclaration | FunctionExpression | ArrowFunctionExpression;

// What is known about a place in the code before it runs.
export type Site = {
  line: number;
  kind: "run" | "if" | "if-else" | "loop" | "each" | "return" | "enter";
  name?: string; // the variable it sets, or the function it is in
  text?: string; // the expression, as written
  leaves: { id: number; start: number; end: number }[]; // its values, as places in `text`
};

export type Instrumented = {
  code: string;
  name: string; // the function to call
  sites: Site[];
  pointers: [variable: string, array: string][]; // variables used to look something up in an array
  constants: string[];
};

export class CodeError extends Error {
  line: number;
  constructor(message: string, line: number) {
    super(message);
    this.line = line;
  }
}

const isNode = (value: unknown): value is AnyNode => typeof (value as AnyNode | null)?.type === "string";

// Every node directly inside this one, with the name of its place.
function childrenOf(node: AnyNode): { key: string; child: AnyNode }[] {
  return Object.entries(node)
    .flatMap(([key, value]) => (Array.isArray(value) ? value : [value]).filter(isNode).map((child) => ({ key, child })))
    .toSorted((a, b) => a.child.start - b.child.start);
}

const isFunction = (node: AnyNode): node is FunctionNode =>
  node.type === "FunctionDeclaration" || node.type === "FunctionExpression" || node.type === "ArrowFunctionExpression";

// The names a pattern such as `[a, b = 1]` creates.
function namesIn(pattern: AnyNode | null): string[] {
  if (!pattern) return [];
  switch (pattern.type) {
    case "Identifier":
      return [pattern.name];
    case "AssignmentPattern":
      return namesIn(pattern.left);
    case "RestElement":
      return namesIn(pattern.argument);
    case "ArrayPattern":
      return pattern.elements.flatMap(namesIn);
    case "ObjectPattern":
      return pattern.properties.flatMap((property) => namesIn(property.type === "Property" ? property.value : property));
    default:
      return [];
  }
}

const declaredBy = (statement: AnyNode): string[] =>
  statement.type === "VariableDeclaration" ? statement.declarations.flatMap(({ id }) => namesIn(id)) : [];

// `var` belongs to the whole function, wherever it is written.
function varsIn(node: AnyNode): string[] {
  const own = node.type === "VariableDeclaration" && node.kind === "var" ? declaredBy(node) : [];
  return [...own, ...childrenOf(node).flatMap(({ child }) => (isFunction(child) ? [] : varsIn(child)))];
}

const isBlockLike = (node: AnyNode) => node.type === "BlockStatement" || node.type === "Program";

export function instrument(source: string, wantedName?: string): Instrumented {
  let program: Program;
  try {
    program = parse(source, { ecmaVersion: "latest", sourceType: "script", locations: true });
  } catch (error) {
    const { message, loc } = error as SyntaxError & { loc?: { line: number } };
    throw new CodeError(message.replace(/ \(\d+:\d+\)$/, ""), loc?.line ?? 1);
  }

  const sites: Site[] = [];
  const pointers = new Map<string, [string, string]>();
  const constants = new Set<string>();
  const copies: [variable: string, source: string][] = []; // `let end = start`
  let leafCount = 0;

  const textOf = (node: AnyNode) => source.slice(node.start, node.end);
  const lineOf = (node: AnyNode) => node.loc!.start.line;

  // Notes a place. Its expression is remembered with the values inside it, which are known later.
  function addSite(site: Omit<Site, "leaves" | "text">, expression?: AnyNode | null) {
    sites.push({ ...site, text: expression ? textOf(expression) : undefined, leaves: [] });
    return sites.length - 1;
  }

  // Functions instead of values, because a variable may not exist yet.
  const scopeText = (scope: string[]) => `{${[...new Set(scope)].map((name) => `${name}: () => ${name}`).join(", ")}}`;
  const step = (site: number, scope: string[] | null) => `$vt.step(${site}, ${scope ? scopeText(scope) : "null"})`;

  type Context = { scope: string[]; site?: number; base?: number; isFilled?: boolean };

  // Writes the code of a node again, with its children replaced.
  function rewrite(node: AnyNode, context: Context, replace = write) {
    let text = "";
    let at = node.start;
    for (const { key, child } of childrenOf(node)) {
      if (child.start < at) continue;
      text += source.slice(at, child.start) + replace(child, context, node, key);
      at = child.end;
    }
    return text + source.slice(at, node.end);
  }

  // A value inside an expression, so a step can say "12 > 5" instead of "values[i] > largest".
  function addLeaf(node: AnyNode, { site, base = 0, isFilled }: Context) {
    if (site === undefined) return -1;
    const id = leafCount++;
    if (!isFilled) {
      sites[site].leaves.push({ id, start: node.start - base, end: node.end - base });
    }
    return id;
  }

  // Places where an identifier is simply read.
  const isRead = (parent: AnyNode, key: string) =>
    (parent.type === "BinaryExpression" || parent.type === "LogicalExpression" || parent.type === "ConditionalExpression") ||
    (parent.type === "UnaryExpression" && parent.operator !== "typeof" && parent.operator !== "delete") ||
    ((parent.type === "CallExpression" || parent.type === "NewExpression") && key === "arguments") ||
    (parent.type === "MemberExpression" && parent.computed && key === "property") ||
    (parent.type === "AssignmentExpression" && key === "right") ||
    (parent.type === "VariableDeclarator" && key === "init") ||
    parent.type === "ArrayExpression" ||
    parent.type === "TemplateLiteral" ||
    parent.type === "ReturnStatement" ||
    ((parent.type === "IfStatement" || parent.type === "ForStatement" || parent.type === "WhileStatement" || parent.type === "DoWhileStatement") && key === "test");

  const isAlsoWritten = (parent: AnyNode, key: string) =>
    (parent.type === "AssignmentExpression" && key === "left") ||
    parent.type === "UpdateExpression" ||
    ((parent.type === "ForOfStatement" || parent.type === "ForInStatement") && key === "left");

  // Finds which variables point into which array: `i` in `values[i]` and `values[i - 1]`.
  function notePointers(array: AnyNode, index: AnyNode) {
    if (array.type !== "Identifier") return;
    const visit = (node: AnyNode) => {
      if (node.type === "Identifier") pointers.set(`${node.name} ${array.name}`, [node.name, array.name]);
      else if (node.type === "BinaryExpression" || node.type === "UpdateExpression") childrenOf(node).forEach(({ child }) => visit(child));
    };
    visit(index);
  }

  // A variable that starts as a copy of a position is probably made from a position too.
  function noteCopy(node: AnyNode) {
    if (node.type !== "VariableDeclaration") return;
    for (const { id, init } of node.declarations) {
      if (id.type === "Identifier" && init?.type === "Identifier") copies.push([id.name, init.name]);
    }
  }

  function write(node: AnyNode, context: Context, parent: AnyNode, key: string): string {
    if (isFunction(node)) {
      const isNamed = parent.type === "VariableDeclarator" && parent.id.type === "Identifier";
      return writeFunction(node, context.scope, isNamed ? (parent.id as { name: string }).name : undefined);
    }
    switch (node.type) {
      case "Identifier":
        return isRead(parent, key) && context.site !== undefined ? `$vt.value(${addLeaf(node, context)}, ${node.name})` : node.name;
      case "Property":
        return node.shorthand ? textOf(node) : rewrite(node, context);
      case "ChainExpression":
      case "MetaProperty":
      case "ClassDeclaration":
      case "ClassExpression":
        return textOf(node);
      case "ArrayPattern":
      case "ObjectPattern":
        return rewrite(node, context, writeTarget);
      case "MemberExpression": {
        if (isAlsoWritten(parent, key)) return writeTarget(node, context);
        const isPlain = (key === "callee" && parent.type === "CallExpression") || (parent.type === "UnaryExpression" && parent.operator === "delete") || key === "tag" || node.object.type === "Super";
        if (!node.computed) {
          const isLength = node.property.type === "Identifier" && node.property.name === "length";
          const text = rewrite(node, context);
          return isLength && !isPlain && context.site !== undefined ? `$vt.value(${addLeaf(node, context)}, ${text})` : text;
        }
        notePointers(node.object, node.property);
        if (isPlain) return rewrite(node, context);
        const leaf = addLeaf(node, context);
        // The whole lookup is shown as one value, so what is inside it is not.
        const inside = { ...context, isFilled: true };
        return `$vt.read(${leaf}, (${write(node.object, inside, node, "object")}), (${write(node.property, inside, node, "property")}))`;
      }
      case "BlockStatement":
        return writeBlock(node, context.scope);
      default:
        return isStatement(node) ? writeStatement(node, context.scope).join("") : rewrite(node, context);
    }
  }

  // The left side of an assignment. It notes which block is written to.
  function writeTarget(node: AnyNode, context: Context): string {
    if (node.type === "MemberExpression" && node.computed && node.object.type === "Identifier") {
      notePointers(node.object, node.property);
      const index = write(node.property, { ...context, isFilled: true }, node, "property");
      return `${node.object.name}[$vt.write(${node.object.name}, (${index}))]`;
    }
    if (node.type === "Identifier") return node.name;
    if (node.type === "Property" && node.shorthand) return textOf(node);
    if (node.type === "AssignmentPattern") {
      return writeTarget(node.left, context) + source.slice(node.left.end, node.right.start) + write(node.right, context, node, "right");
    }
    return rewrite(node, context, writeTarget);
  }

  const isStatement = (node: AnyNode) => node.type.endsWith("Statement") || node.type === "VariableDeclaration";

  function writeBlock(node: AnyNode, scope: string[], before = "", after = "") {
    const body = isBlockLike(node) ? (node as { body: AnyNode[] }).body : [node];
    const names = [...scope, ...body.flatMap(declaredBy)];
    let text = "";
    let at = isBlockLike(node) ? node.start + (node.type === "Program" ? 0 : 1) : node.start;
    for (const statement of body) {
      const [prefix, code] = isFunction(statement) ? ["", writeFunction(statement, names)] : writeStatement(statement, names);
      text += `${source.slice(at, statement.start)}${prefix && `;${prefix};`}${code}`;
      at = statement.end;
    }
    const rest = isBlockLike(node) ? source.slice(at, node.end - (node.type === "Program" ? 0 : 1)) : "";
    return node.type === "Program" ? text + rest : `{${before}${text}${rest}${after}}`;
  }

  // The expression a simple statement is about.
  function subjectOf(node: AnyNode): { name?: string; expression?: AnyNode | null } {
    if (node.type === "VariableDeclaration" && node.declarations.length === 1) {
      const [{ id, init }] = node.declarations;
      return id.type === "Identifier" ? { name: id.name, expression: init } : {};
    }
    if (node.type !== "ExpressionStatement") return {};
    const { expression } = node;
    if (expression.type === "AssignmentExpression" && expression.left.type !== "ArrayPattern" && expression.left.type !== "ObjectPattern") {
      return { name: textOf(expression.left), expression: expression.operator === "=" ? expression.right : expression };
    }
    return {};
  }

  // What goes before a statement, and the statement itself.
  function writeStatement(node: AnyNode, scope: string[]): [prefix: string, code: string] {
    const line = lineOf(node);
    const condition = (test: Expression, kind: Site["kind"], names: string[]) => {
      const site = addSite({ line: lineOf(test), kind }, test);
      const text = write(test, { scope: names, site, base: test.start }, node, "test");
      return `(${step(site, names)}, $vt.test(${site}, (${text})))`;
    };
    switch (node.type) {
      case "BlockStatement":
        return ["", writeBlock(node, scope)];
      case "EmptyStatement":
      case "BreakStatement":
      case "ContinueStatement":
      case "ClassDeclaration":
        return ["", textOf(node)];
      case "LabeledStatement": {
        const [prefix, code] = writeStatement(node.body, scope);
        return [prefix, `${node.label.name}: ${code}`];
      }
      case "IfStatement": {
        const test = condition(node.test, node.alternate ? "if-else" : "if", scope);
        const other = node.alternate;
        const otherwise = !other ? "" : ` else ${other.type === "IfStatement" ? writeStatement(other, scope)[1] : writeBlock(other, scope)}`;
        return ["", `if (${test}) ${writeBlock(node.consequent, scope)}${otherwise}`];
      }
      case "WhileStatement":
        return ["", `while (${condition(node.test, "loop", scope)}) ${writeBlock(node.body, scope)}`];
      case "DoWhileStatement":
        return ["", `do ${writeBlock(node.body, scope)} while (${condition(node.test, "loop", scope)});`];
      case "ForStatement": {
        const { init, test, update, body } = node;
        const names = [...scope, ...(init ? declaredBy(init) : [])];
        if (init) noteCopy(init);
        const first = init && addSite({ line, kind: "run", ...(init.type === "VariableDeclaration" ? { name: subjectOf(init).name } : {}) });
        // Nothing is noted inside, because the first values are shown anyway.
        const start = init ? rewrite(init, { scope: names }) : "";
        const next = update && `${step(addSite({ line, kind: "run" }), names)}, ${write(update, { scope: names }, node, "update")}`;
        // Without a condition, the loop still has to report that it goes round.
        const check = test ? condition(test, "loop", names) : `(${step(addSite({ line, kind: "run" }), names)}, true)`;
        return [init ? step(first as number, null) : "", `for (${start}; ${check}; ${next ?? ""}) ${writeBlock(body, names)}`];
      }
      case "ForOfStatement":
      case "ForInStatement": {
        const own = node.left.type === "VariableDeclaration" ? declaredBy(node.left) : namesIn(node.left);
        if (node.left.type === "VariableDeclaration" && node.left.kind === "const") own.forEach((name) => constants.add(name));
        const names = [...scope, ...own];
        const site = addSite({ line, kind: "each", name: own.length === 1 ? own[0] : undefined });
        const list = write(node.right, { scope }, node, "right");
        const over = node.type === "ForOfStatement" ? `of $vt.each(${site}, (${list}))` : `in ${list}`;
        return ["", `for (${textOf(node.left)} ${over}) ${writeBlock(node.body, names, `${step(site, names)};`)}`];
      }
      case "ReturnStatement": {
        const site = addSite({ line, kind: "return" }, node.argument);
        const value = node.argument ? write(node.argument, { scope, site, base: node.argument.start }, node, "argument") : "undefined";
        return [step(site, scope), `return $vt.leave(${site}, (${value}));`];
      }
      case "SwitchStatement": {
        const names = [...scope, ...node.cases.flatMap(({ consequent }) => consequent.flatMap(declaredBy))];
        const site = addSite({ line, kind: "run" });
        const cases = node.cases.map((one) => {
          const body = one.consequent.map((statement) => writeStatement(statement, names).join(";"));
          return `${one.test ? `case ${textOf(one.test)}` : "default"}: ${body.join("\n")}`;
        });
        return [step(site, scope), `switch (${write(node.discriminant, { scope }, node, "discriminant")}) {\n${cases.join("\n")}\n}`];
      }
      case "TryStatement":
        return ["", rewrite(node, { scope })];
      default: {
        if (node.type === "VariableDeclaration" && node.kind === "const") declaredBy(node).forEach((name) => constants.add(name));
        const { name, expression } = subjectOf(node);
        noteCopy(node);
        const site = addSite({ line, kind: "run", name }, expression);
        return [step(site, scope), `${rewrite(node, { scope, site, base: expression?.start, isFilled: !expression })};`];
      }
    }
  }

  function writeFunction(node: FunctionNode, scope: string[], name = node.id?.name): string {
    const params = node.params.flatMap(namesIn);
    const names = [...scope, ...params];
    // A short arrow function is one expression, so there are no steps inside it.
    if (node.body.type !== "BlockStatement") {
      return source.slice(node.start, node.body.start) + write(node.body, { scope: names }, node, "body") + source.slice(node.body.end, node.end);
    }
    const inside = [...names, ...varsIn(node.body)];
    const site = addSite({ line: lineOf(node), kind: "enter", name });
    return (
      source.slice(node.start, node.body.start) +
      writeBlock(node.body, inside, `$vt.enter(${site}, ${scopeText(inside)}, ${JSON.stringify(params)}); try {`, `} catch (error) { $vt.fail(error); throw error; } finally { $vt.exit(); }`)
    );
  }

  const functions = program.body.flatMap((node): string[] => {
    if (node.type === "FunctionDeclaration") return [node.id.name];
    if (node.type !== "VariableDeclaration") return [];
    return node.declarations.flatMap(({ id, init }) => (init && isFunction(init) && id.type === "Identifier" ? [id.name] : []));
  });
  const name = functions.find((one) => one === wantedName) ?? functions[0];
  if (!name) throw new CodeError("There is no function to run.", 1);

  // What stands outside the functions runs without being shown.
  const code = program.body
    .map((node) => (node.type === "FunctionDeclaration" ? writeFunction(node, []) : rewrite(node, { scope: [] })))
    .join("\n");
  for (const [variable, original] of copies) {
    for (const [pointer, array] of [...pointers.values()]) {
      if (pointer === variable) pointers.set(`${original} ${array}`, [original, array]);
    }
  }
  return { code, name, sites, pointers: [...pointers.values()], constants: [...constants] };
}
