import { createServer } from "node:http";

async function loadCart(url) {
  if (url === "/ben") throw new Error("no cart");
  return "2 books";
}
async function countVisit(url) {
  if (url === "/cara") throw new Error("disk is full");
}

const server = createServer(async (req, res) => {
  try {
    const cart = await loadCart(req.url);
    countVisit(req.url);
    res.end(cart);
  } catch (error) {
    res.writeHead(500).end(error.message);
  }
});

server.listen(4000, async () => {
  for (const name of ["asha", "ben", "cara"]) {
    const url = "http://localhost:4000/" + name;
    const res = await fetch(url);
    console.log(name, res.status, await res.text());
  }
});
process.on("exit", (code) => console.log("exit", code));
