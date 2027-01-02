import express from "express";
import { ask } from "./ask.js";
import { findOrder } from "./orders.js";

const app = express();

app.get("/cart", (req, res) => {
  res.json(cart.items);
});

app.get("/orders/:id", async (req, res) => {
  const order = await findOrder(req.params.id);
  res.json(order);
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("log:", error.message);
  const status = error.status ?? 500;
  const isOurs = status >= 500;
  const text = isOurs ? "Server problem" : error.message;
  res.status(status).json({ error: text });
});

const server = app.listen(4000, async () => {
  await ask("/cart");
  await ask("/orders/7");
  await ask("/orders/999");
  server.close();
});
