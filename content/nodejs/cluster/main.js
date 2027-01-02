import cluster from "node:cluster";
import { once } from "node:events";
import { createServer } from "node:http";
import { visit } from "./browser.js";

if (cluster.isPrimary) {
  // A real server starts os.availableParallelism() workers.
  await once(cluster.fork(), "listening");
  await once(cluster.fork(), "listening");
  await visit("POST", "/login");
  await visit("GET", "/me");
  await visit("GET", "/me");
  await visit("GET", "/me");
  cluster.disconnect();
} else {
  const loggedIn = new Set();
  const server = createServer((req, res) => {
    if (req.url === "/login") loggedIn.add("Asha");
    const isKnown = loggedIn.has("Asha");
    const text = isKnown ? "Hi Asha" : "Who are you?";
    res.end(`worker ${cluster.worker.id}: ${text}`);
  });
  server.listen(4000);
}
