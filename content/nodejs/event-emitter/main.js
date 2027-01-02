import { EventEmitter } from "node:events";

const shop = new EventEmitter();

shop.on("order", function email(item) {
  console.log("email:", item);
});
shop.on("order", function stock(item) {
  console.log("stock:", item);
});
shop.once("order", function gift(item) {
  console.log("gift:", item);
});

shop.emit("order", "book");
console.log("after emit");

shop.emit("order", "pen");
console.log("heard:", shop.emit("refund", "pen"));

shop.once("error", function log(error) {
  console.log("log:", error.message);
});
shop.emit("error", new Error("no ink"));
shop.emit("error", new Error("no ink"));
console.log("still open");
