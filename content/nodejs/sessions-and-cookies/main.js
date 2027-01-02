import express from "express";
import { visit } from "./browser.js";
import { end, find, start } from "./sessions.js";
const app = express();
const rules = "Path=/; HttpOnly; Secure; SameSite=Lax";

app.post("/login", (req, res) => {
  const id = start("Asha"); // after the password check
  res.set("Set-Cookie", `sid=${id}; ${rules}`);
  res.send("Hi");
});
app.get("/me", (req, res) => {
  const session = find(req);
  if (session) res.json({ user: session.user });
  else res.status(401).send("Please log in");
});
app.post("/logout", (req, res) => {
  end(req);
  res.set("Set-Cookie", `sid=; Max-Age=0; ${rules}`);
  res.send("Bye");
});

const server = app.listen(4000, async () => {
  await visit("GET", "/me");
  const copy = await visit("POST", "/login");
  await visit("GET", "/me");
  await visit("POST", "/logout");
  await visit("GET", "/me", copy);
  server.close();
});
