import { createServer } from "node:http";

const server = createServer((req, res) => {
  console.log(req.method, req.url);
  if (req.url === "/hello") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hi there");
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

server.listen(4000, async () => {
  console.log("Waiting on port 4000");
  const good = await fetch("http://localhost:4000/hello");
  console.log(good.status, await good.text());
  const bad = await fetch("http://localhost:4000/nope");
  console.log(bad.status, await bad.text());
  server.close();
});
