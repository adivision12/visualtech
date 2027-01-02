import { createServer } from "node:http";
import { post } from "./phone.js";

const LIMIT = 30; // bytes. A real one is much higher
const server = createServer((req, res) => {
  const pieces = [];
  let size = 0;
  req.on("data", (piece) => {
    size += piece.length;
    if (size <= LIMIT) pieces.push(piece);
  });
  req.on("end", () => {
    console.log("kept:", pieces.length);
    if (size > LIMIT) return res.writeHead(413).end("Too big");
    try {
      const text = Buffer.concat(pieces).toString();
      res.end("Hello " + JSON.parse(text).name);
    } catch {
      res.writeHead(400).end("Not JSON");
    }
  });
});

server.listen(4000, async () => {
  await post('{"name":"As', 'ha"}');
  await post('{"name":', "Ben}");
  await post("x".repeat(20), "x".repeat(20), "x".repeat(20));
  server.close();
});
