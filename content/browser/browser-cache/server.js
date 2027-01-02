import { hash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const year = "max-age=31536000, immutable";
const files = {
  "/logo.png": ["image/png", "max-age=60"],
  "/index.html": ["text/html", "no-cache"],
  "/account.json": ["application/json", "no-store"],
  "/app.3f9a.js": ["text/javascript", year],
};

createServer(async (req, res) => {
  if (!files[req.url]) return res.writeHead(404).end();
  const [type, rule] = files[req.url];
  const body = await readFile("site" + req.url);
  const tag = `"${hash("sha1", body)}"`;

  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", rule);
  res.setHeader("ETag", tag);
  if (req.headers["if-none-match"] === tag) {
    return res.writeHead(304).end();
  }
  res.end(body);
}).listen(4000);
