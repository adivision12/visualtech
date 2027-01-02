import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

// Runs the SQL of a lesson in a real database, and gives back the answer of each statement.

export type Rows = Record<string, string>[];

const show = (value: unknown) => (value === null ? "NULL" : typeof value === "number" && !Number.isInteger(value) ? String(Math.round(value * 100) / 100) : String(value));
const shown = (rows: object[]): Rows => rows.map((row) => Object.fromEntries(Object.entries(row).map(([name, value]) => [name, show(value)])));

export function runSql(folder: string, file: string) {
  const database = new DatabaseSync(":memory:");
  const setup = join(folder, "setup.sql");
  if (existsSync(setup)) database.exec(readFileSync(setup, "utf8"));
  const tables = Object.fromEntries(
    database
      .prepare("select name from sqlite_master where type = 'table'")
      .all()
      .map(({ name }) => [String(name), shown(database.prepare(`select * from "${name}"`).all())]),
  );
  const statements = readFileSync(join(folder, file), "utf8")
    .replace(/--.*$/gm, "")
    .split(";")
    .map((text) => text.trim())
    .filter(Boolean);
  const answers = statements.map((text): { text: string; rows: Rows; error?: string } => {
    try {
      return { text, rows: shown(database.prepare(text).all()) };
    } catch (error) {
      return { text, rows: [], error: (error as Error).message };
    }
  });
  database.close();
  return { tables, answers };
}
