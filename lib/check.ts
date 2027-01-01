// TypeScript cannot check a JSON file, so these do. They find missing, misspelled and wrong
// values, and say where they are.

export type Check = (value: unknown, place: string) => void;

export function fail(place: string, problem: string): never {
  throw new Error(`${place} ${problem}`);
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const text: Check = (value, place) => {
  if (typeof value !== "string") fail(place, "must be a text");
};

export const number: Check = (value, place) => {
  if (typeof value !== "number") fail(place, "must be a number");
};

export const oneOf = (...allowed: unknown[]): Check => (value, place) => {
  if (!allowed.includes(value)) fail(place, `must be one of: ${allowed.join(", ")}`);
};

export const list = (item: Check, least = 0): Check => (value, place) => {
  if (!Array.isArray(value)) return fail(place, "must be a list");
  if (value.length < least) fail(place, `needs at least ${least}`);
  value.forEach((entry, i) => item(entry, `${place}[${i}]`));
};

// A list with a fixed order, such as [title, text, change?].
export const tuple = (items: Check[], needed = items.length): Check => (value, place) => {
  if (!Array.isArray(value)) return fail(place, "must be a list");
  if (value.length < needed || value.length > items.length) fail(place, `has ${value.length} values, which is not right`);
  value.forEach((entry, i) => items[i](entry, `${place}[${i}]`));
};

// An object whose names are free, such as the names of parts.
export const named = (item: Check): Check => (value, place) => {
  if (!isObject(value)) return fail(place, "must be an object");
  for (const [name, entry] of Object.entries(value)) item(entry, `${place}.${name}`);
};

export const object = (needed: Record<string, Check>, optional: Record<string, Check> = {}): Check => (value, place) => {
  if (!isObject(value)) return fail(place, "must be an object");
  for (const name of Object.keys(needed)) if (!(name in value)) fail(`${place}.${name}`, "is missing");
  const known = { ...needed, ...optional };
  for (const [name, entry] of Object.entries(value)) {
    if (!Object.hasOwn(known, name)) fail(`${place}.${name}`, "is not a known name");
    known[name](entry, `${place}.${name}`);
  }
};

export function parseJson(json: string, file: string, change?: (key: string, value: never) => unknown): unknown {
  try {
    return JSON.parse(json, change as Parameters<typeof JSON.parse>[1]);
  } catch (error) {
    throw new Error(`${file} is not valid JSON: ${(error as Error).message}`);
  }
}
