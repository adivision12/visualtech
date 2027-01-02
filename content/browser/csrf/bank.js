import { createServer } from "node:http";
import { text } from "node:stream/consumers";

let balance = 100;

createServer(async (req, res) => {
  if (req.url === "/login") {
    res.setHeader("Set-Cookie", "sid=a91f; Secure; HttpOnly");
    return res.end("Hi Asha");
  }
  if (req.headers.cookie !== "sid=a91f") {
    return res.writeHead(401).end("Please log in");
  }
  // Wrong: only the cookie counts
  const form = new URLSearchParams(await text(req));
  balance -= Number(form.get("amount"));
  res.end(`You have ${balance} euros`);
}).listen(4000);
