import { createServer } from "node:http";

const rules = [
  "HttpOnly", // no script of the page can read it
  "Secure", // only with https
  "SameSite=Lax", // mostly not from other websites
  "Max-Age=3600", // one hour
  "Path=/", // for every page of the shop
];

createServer((req, res) => {
  if (req.url === "/login") {
    const cookie = ["sid=a91f", ...rules].join("; ");
    res.setHeader("Set-Cookie", cookie);
  }
  if (req.url === "/cart") {
    console.log("server got", req.headers.cookie);
  }
  res.end("Hello");
}).listen(4000);
