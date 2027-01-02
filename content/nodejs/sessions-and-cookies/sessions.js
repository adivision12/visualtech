import { randomBytes } from "node:crypto";

const sessions = new Map();
const HOUR = 60 * 60 * 1000;
const idOf = (req) =>
  /(?:^|; )sid=([\w-]+)/.exec(req.get("cookie"))?.[1];

export function start(user) {
  const id = randomBytes(32).toString("base64url");
  sessions.set(id, { user, ends: Date.now() + HOUR });
  return id;
}

export function find(req) {
  const session = sessions.get(idOf(req));
  if (session?.ends > Date.now()) return session;
  end(req);
}

export function end(req) {
  sessions.delete(idOf(req));
}
