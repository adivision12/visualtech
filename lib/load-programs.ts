import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseProgram, type Programs } from "./program.ts";

const folder = join(process.cwd(), "content/code");
const endings = { python: "py", java: "java", cpp: "cpp" } as const;

// Server only. Read each time, so that while developing a saved file shows after a refresh.
export function loadPrograms(slug: string): Programs {
  const load = (language: keyof Programs) => {
    const file = `${language}/${slug}.${endings[language]}`;
    return parseProgram(readFileSync(join(folder, file), "utf8"), file);
  };
  return { python: load("python"), java: load("java"), cpp: load("cpp") };
}
