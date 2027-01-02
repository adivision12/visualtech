import { Router } from "express";

const list = [{ id: 1, name: "Milo" }];
let lastId = 1;
export const pets = Router();

pets.get("/", (req, res) => res.json(list));

pets.post("/", (req, res) => {
  const pet = { id: ++lastId, name: req.body.name };
  list.push(pet);
  res.status(201).json(pet);
});

pets.use("/:id", (req, res, next) => {
  const id = Number(req.params.id);
  req.pet = list.find((pet) => pet.id === id);
  if (req.pet) next();
  else res.status(404).json({ error: "No such pet" });
});

pets.get("/:id", (req, res) => res.json(req.pet));
pets.patch("/:id", (req, res) => {
  req.pet.name = req.body.name;
  res.json(req.pet);
});
pets.delete("/:id", (req, res) => {
  list.splice(list.indexOf(req.pet), 1);
  res.status(204).end();
});
