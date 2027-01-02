import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Runs the program of a Node.js lesson in a folder of its own, and gives back what it prints.

const PORT = "4000"; // the lessons use this one
const express = resolve("features/tour/real/express");

const freePort = () =>
  new Promise<number>((done) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address() as { port: number };
      server.close(() => done(port));
    });
  });

export async function runNode(folder: string, file: string, args: string[] = []): Promise<string[]> {
  const place = mkdtempSync(join(tmpdir(), "visualtech-"));
  const port = String(await freePort());
  try {
    cpSync(folder, place, { recursive: true });
    for (const name of readdirSync(place, { recursive: true, encoding: "utf8" })) {
      if (/\.(js|mjs|cjs|env)$|^\.env/.test(name)) writeFileSync(join(place, name), readFileSync(join(place, name), "utf8").replaceAll(PORT, port));
    }
    if (!existsSync(join(place, "package.json"))) writeFileSync(join(place, "package.json"), '{ "type": "module" }');
    cpSync(express, join(place, "node_modules/express"), { recursive: true });
    // Errors are printed in the same place as everything else, so they keep their order.
    const same = "data:text/javascript,console.error=console.warn=(...all)=>console.log(...all)";
    const child = spawn(process.execPath, ["--no-warnings", "--import", same, file, ...args], { cwd: place, env: { PATH: process.env.PATH, NODE_ENV: undefined } as unknown as NodeJS.ProcessEnv, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    let errors = "";
    child.stdout.on("data", (text) => (output += text));
    child.stderr.on("data", (text) => (errors += text));
    const timer = setTimeout(() => child.kill(), 8000);
    await new Promise((done) => child.on("close", done));
    clearTimeout(timer);
    const [crash] = /^(?:Uncaught )?\w*Error(?: \[\w+\])?: .*$/m.exec(errors) ?? [];
    return [...output.trim().split("\n"), ...(crash ? [crash] : [])].filter(Boolean).map((line) => line.replaceAll(port, PORT).trim());
  } finally {
    rmSync(place, { recursive: true, force: true });
  }
}
