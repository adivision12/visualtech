import { pbkdf2 } from "node:crypto";
import { stat } from "node:fs";
import { createServer } from "node:http";

const ready = (job) => console.log(job, "is ready");
const hash = (job, rounds) =>
  pbkdf2("secret", "salt", rounds, 64, "sha512", () =>
    ready(job),
  );

const server = createServer((req, res) => res.end("hi"));
server.listen(4000, async () => {
  hash("short hash", 800_000);
  hash("long hash", 3_000_000);
  hash("long hash", 3_000_000);
  hash("long hash", 3_000_000);
  stat("main.js", () => ready("file size"));

  await fetch("http://127.0.0.1:4000");
  ready("web page");
  server.close();
});
