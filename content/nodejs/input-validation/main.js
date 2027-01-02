import express from "express";
import { ask } from "./ask.js";
import { checkUser } from "./check.js";

const app = express();
app.use(express.json());
const users = [];

app.post("/trusting", (req, res) => {
  users.push({ isAdmin: false, ...req.body });
  res.status(201).json(users.at(-1));
});

app.post("/careful", (req, res) => {
  const { errors, user } = checkUser(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  users.push({ isAdmin: false, ...user });
  res.status(201).json(users.at(-1));
});

const server = app.listen(4000, async () => {
  const eve = { name: "Eve", age: 30, isAdmin: true };
  const odd = { name: "x".repeat(5000), age: "30" };
  await ask("/trusting", eve);
  await ask("/careful", odd);
  await ask("/careful", eve);
  server.close();
});
