// Runs the program of every DSA lesson in Python, Java and C++, and compares the
// answers with the JavaScript one. Run `npm run test:code` or, for a few lessons,
// `LESSONS=find-maximum,two-sum npm run test:code`.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { shownLessons, type ShownLesson } from "./code/cases.ts";

const wanted = (process.env.LESSONS ?? "").split(",").filter(Boolean);
const lessons = shownLessons().filter(({ slug }) => wanted.length === 0 || wanted.includes(slug));
const folder = mkdtempSync(join(tmpdir(), "visualtech-code-"));
after(() => rmSync(folder, { recursive: true }));

const casesFile = join(folder, "cases.json");
writeFileSync(casesFile, JSON.stringify(lessons.map(({ slug, name, cases }) => ({ slug, name, cases }))));

const run = (command: string, args: string[]) =>
  execFileSync(command, args, { encoding: "utf8", maxBuffer: 1e9, timeout: 300_000, stdio: ["ignore", "pipe", "inherit"] });
const withoutMarks = (source: string) => source.replace(/\s*(?:#|\/\/)(?: @\d+)+$/gm, "");
const sourceOf = (language: string, slug: string, ending: string) =>
  withoutMarks(readFileSync(`content/code/${language}/${slug}.${ending}`, "utf8"));

function compare({ slug, cases }: ShownLesson, answers: unknown[]) {
  assert.equal(answers.length, cases.length);
  assert.ok(cases.length >= 5, "too few inputs to trust");
  cases.forEach(({ args, expected }, i) => assert.deepEqual(answers[i], expected, `${slug} ${JSON.stringify(args)}`));
}

// For the smallest inputs these animations end on a line that JavaScript does not reach either.
const alsoSkippedInJavaScript = new Set(["merge-sort 7", "quick-sort 6", "breadth-first-search 9"]);

test("Python", async (t) => {
  type Result = { answer: unknown; missed: number[] };
  const all: Record<string, { results: Result[]; unused: string[] }> = JSON.parse(run("python3", ["tests/code/runner.py", "content/code/python", casesFile]));
  for (const lesson of lessons) {
    await t.test(lesson.slug, () => {
      const { results: answers, unused } = all[lesson.slug];
      assert.deepEqual(unused, [], "no input ever ran these lines");
      compare(lesson, answers.map(({ answer }) => answer));
      answers.forEach(({ missed }, i) => {
        const wrong = missed.filter((line) => !alsoSkippedInJavaScript.has(`${lesson.slug} ${line}`));
        assert.deepEqual(wrong, [], `highlighted but never ran, for ${JSON.stringify(lesson.cases[i].args)}`);
      });
      for (const line of new Set(lesson.cases.flatMap(({ lines }) => lines))) {
        const hasRun = lesson.cases.some(({ lines }, i) => lines.includes(line) && !answers[i].missed.includes(line));
        assert.ok(hasRun, `the line marked @${line} never ran`);
      }
    });
  }
});

const cached = join(homedir(), ".cache/visualtech/jdk");
const javaHome =
  process.env.JAVA_HOME ?? (existsSync(cached) ? join(cached, readdirSync(cached).find((name) => name.startsWith("jdk"))!, "Contents/Home") : "");

test("Java", { skip: !javaHome && "no Java compiler: set JAVA_HOME" }, async (t) => {
  const sources = join(folder, "java");
  const save = (path: string, text: string) => {
    mkdirSync(join(sources, path, ".."), { recursive: true });
    writeFileSync(join(sources, path), text);
    return join(sources, path);
  };
  const files = [
    save("nodes/ListNode.java", "package nodes; public class ListNode { public int value; public ListNode next; public ListNode(int value) { this.value = value; } }"),
    save("nodes/TreeNode.java", "package nodes; public class TreeNode { public int value; public TreeNode left, right; public TreeNode(int value) { this.value = value; } }"),
    "tests/code/Runner.java",
    ...lessons.map(({ slug }) => {
      const source = sourceOf("java", slug, "java");
      const name = slug.replaceAll("-", "_");
      const head = `package ${name}; import java.util.*; import nodes.*; `;
      const field = slug === "linked-list" ? "ListNode head; " : "";
      // On one line, so that the compiler reports the line numbers of our file.
      return save(`${name}/Solution.java`, /^class /m.test(source) ? head + source : `${head}class Solution { ${field}${source}\n}`);
    }),
  ];
  const classes = join(folder, "classes");
  run(join(javaHome, "bin/javac"), ["-Xlint:all", "-Werror", "-d", classes, ...files]);
  const results = JSON.parse(run(join(javaHome, "bin/java"), ["-cp", classes, "Runner", casesFile]));
  for (const lesson of lessons) await t.test(lesson.slug, () => compare(lesson, results[lesson.slug]));
});

// The types of a C++ function's parameters, for the version that takes `count` values.
function parameterTypes(source: string, name: string, count: number) {
  for (const [, inside] of source.matchAll(new RegExp(String.raw`^[\w<>:,& *]*?\b${name}\((.*)\) \{`, "gm"))) {
    const parts: string[] = [""];
    let depth = 0;
    for (const letter of inside) {
      depth += letter === "<" ? 1 : letter === ">" ? -1 : 0;
      if (letter === "," && depth === 0) parts.push("");
      else parts[parts.length - 1] += letter;
    }
    const needed = parts.filter((part) => !part.includes("=")).length;
    if (count < needed || count > parts.length) continue;
    return parts.slice(0, count).map((part) => part.replace(/=.*/, "").replace(/\bconst\b|&/g, "").trim().replace(/\s*\b\w+$/, ""));
  }
  throw new Error(`No C++ function ${name} with ${count} values.`);
}

const cppCalls: Record<string, string> = {
  stack: "Stack it; write(out, runStructure(it, args[0], &Stack::push, &Stack::pop));",
  queue: "Queue it; write(out, runStructure(it, args[0], &Queue::enqueue, &Queue::dequeue));",
  "linked-list": `LinkedList list;
    for (const Json& action : args[0].items) {
      auto values = make<vector<int>>(action);
      if (values[0]) list.insert(values[1], values[2]); else list.remove(values[1]);
    }
    write(out, list.head);`,
  "hash-table": `HashTable table;
    for (const Json& key : args[0].items) table.add(key.text);
    write(out, table.has(args[1].items[0].text));`,
  "lru-cache": `LruCache cache(make<int>(args[0]));
    vector<bool> answers;
    for (const Json& key : args[1].items) answers.push_back(cache.use(key.text));
    write(out, answers);`,
};

test("C++", async (t) => {
  const parts = lessons.map(({ slug, name, cases }) => {
    const source = sourceOf("cpp", slug, "cpp");
    const space = `lesson_${slug.replaceAll("-", "_")}`;
    const types = cppCalls[slug] ? [] : parameterTypes(source, name, cases[0].args.length);
    const call = cppCalls[slug] ?? `write(out, ${name}(${types.map((type, i) => `make<${type}>(args[${i}])`).join(", ")}));`;
    const program = slug === "linked-list" ? `struct LinkedList { ListNode* head = nullptr;\n#line 1 "${slug}.cpp"\n${source}\n};` : source;
    return {
      program: `namespace ${space} {\n#line 1 "${slug}.cpp"\n${program}\nvoid run(const vector<test::Json>& args, ostream& out) {\n using namespace test;\n ${call}\n}\n}`,
      entry: `{"${slug}", ${space}::run}`,
    };
  });
  const main = join(folder, "main.cpp");
  writeFileSync(
    main,
    `#include "${process.cwd()}/tests/code/runner.hpp"
${parts.map(({ program }) => program).join("\n")}
int main(int, char** argv) {
  map<string, void (*)(const vector<test::Json>&, ostream&)> lessons = {${parts.map(({ entry }) => entry).join(", ")}};
  ifstream file(argv[1]);
  stringstream text;
  text << file.rdbuf();
  size_t at = 0;
  string between = "{";
  for (test::Json& lesson : test::read(text.str(), at).items) {
    cout << between << '"' << lesson.fields["slug"].text << "\\":[";
    between = ",";
    string comma;
    for (test::Json& one : lesson.fields["cases"].items) {
      cout << comma;
      comma = ",";
      lessons.at(lesson.fields["slug"].text)(one.fields["args"].items, cout);
    }
    cout << ']';
  }
  cout << '}' << endl;
}`,
  );
  const program = join(folder, "main");
  // The sanitizers stop the program when it reads outside an array or a number gets too big.
  const checks = ["-std=c++17", "-Wall", "-Wextra", "-Werror", "-g", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"];
  run("c++", [...checks, "-o", program, main]);
  const results = JSON.parse(run(program, [casesFile]));
  for (const lesson of lessons) await t.test(lesson.slug, () => compare(lesson, results[lesson.slug]));
});
