import express from "express";
import { visit } from "./visit.js";

const app = express();

app.use((req, res, next) => {
  console.log("log:", req.url);
  next();
});

app.use((req, res, next) => {
  const table = Number(req.query.table);
  if (!table) return;
  if (table < 1 || table > 20) {
    return res.status(404).send("No such table");
  }
  req.table = table;
  next();
});

app.get("/menu", (req, res) => {
  res.send(`Menu for table ${req.table}`);
});

const server = app.listen(4000, async () => {
  await visit("/menu?table=4");
  await visit("/menu?table=99");
  await visit("/menu");
  server.close();
});
