import { createServer } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { closeDatabase, save } from "./database.js";
import { deploy } from "./deploy.js";

const server = createServer(async (req, res) => {
  console.log("order from", req.url);
  await sleep(300); // paying takes a moment
  save(req.url);
  if (!server.listening) res.setHeader("Connection", "close");
  res.end("saved");
});

process.on("SIGTERM", () => {
  console.log("SIGTERM");
  server.close(closeDatabase);
  setTimeout(() => process.exit(1), 8000).unref();
});

server.listen(4000, deploy);
