import { createServer } from "node:http";

const shop = "https://shop.com";

createServer((req, res) => {
  console.log("api", req.method);
  res.setHeader("Access-Control-Allow-Origin", shop);

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "PUT");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type",
    );
    res.writeHead(204).end();
  } else if (req.url === "/price") res.end("12 euros");
  else res.end("saved");
}).listen(4000);
