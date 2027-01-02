import { createServer } from "node:http";

createServer((req, res) => {
  console.log("api", req.method);
  if (req.url === "/price") res.end("12 euros");
  else res.end("saved");
}).listen(4000);
