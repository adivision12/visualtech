import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { text } from "node:stream/consumers";

const token = randomUUID(); // a real bank: one for each login
let balance = 30;

createServer(async (req, res) => {
  if (req.url === "/login") {
    const rules = "Secure; HttpOnly; SameSite=Lax";
    res.setHeader("Set-Cookie", `sid=a91f; ${rules}`);
    return res.end("Hi Asha");
  }
  if (req.headers.cookie !== "sid=a91f") {
    return res.writeHead(401).end("Please log in");
  }
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/html");
    return res.end(`<form action="/pay" method="post">
      <input type="hidden" name="token" value="${token}">
      <input name="amount"> <button>Pay</button></form>`);
  }
  if (req.method !== "POST") return res.writeHead(405).end();
  const form = new URLSearchParams(await text(req));
  if (form.get("token") !== token) {
    return res.writeHead(403).end("Wrong token");
  }
  balance -= Number(form.get("amount"));
  res.end(`You have ${balance} euros`);
}).listen(4000);
