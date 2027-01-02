import * as jwt from "./token.js";

const users = new Map([["Asha", { role: "guest" }]]);
const token = jwt.create({ name: "Asha", role: "guest" });

const [header, payload, signature] = token.split(".");
console.log("anyone reads:", jwt.unpack(payload).role);
console.log("real token:", !!jwt.check(token));

const admin = { ...jwt.unpack(payload), role: "admin" };
const changed = [header, jwt.pack(admin), signature];
console.log("changed token:", !!jwt.check(changed.join(".")));

users.delete("Asha");
console.log("user deleted:", !!jwt.check(token));

const later = Date.now() + 16 * 60 * 1000;
console.log("16 min later:", !!jwt.check(token, later));
