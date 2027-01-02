import crypto from "node:crypto";

// A real server reads its secret from the environment.
const secret = crypto.randomBytes(32);

export const pack = (data) =>
  Buffer.from(JSON.stringify(data)).toString("base64url");
export const unpack = (part) =>
  JSON.parse(Buffer.from(part, "base64url"));
const sign = (text) =>
  crypto.createHmac("sha256", secret).update(text).digest();

export function create(user) {
  const exp = Math.floor(Date.now() / 1000) + 15 * 60;
  const header = pack({ alg: "HS256", typ: "JWT" });
  const text = `${header}.${pack({ ...user, exp })}`;
  return `${text}.${sign(text).toString("base64url")}`;
}

export function check(token, now = Date.now()) {
  const [header, payload, signature = ""] = token.split(".");
  const right = sign(`${header}.${payload}`);
  const given = Buffer.from(signature, "base64url");
  if (given.length !== right.length) return;
  if (!crypto.timingSafeEqual(given, right)) return;
  const user = unpack(payload);
  if (user.exp > now / 1000) return user;
}
