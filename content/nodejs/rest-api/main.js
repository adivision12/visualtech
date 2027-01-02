import express from "express";
import { ask } from "./ask.js";
import { pets } from "./pets.js";

const app = express();
app.use(express.json());
app.use("/pets", pets);

const server = app.listen(4000, async () => {
  await ask("GET", "/pets");
  await ask("POST", "/pets", { name: "Rx" });
  await ask("PATCH", "/pets/2", { name: "Rex" });
  await ask("DELETE", "/pets/1");
  await ask("GET", "/pets/1");
  server.close();
});
