import crypto from "node:crypto";
import { promisify } from "node:util";

const sha256 = (text) =>
  crypto.createHash("sha256").update(text).digest("hex");
console.log("fast hash:", sha256("sunflower").slice(0, 4));

const scrypt = promisify(crypto.scrypt);
const work = { N: 2 ** 14, r: 8, p: 5 };

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 32, work);
  return { salt, hash };
}

async function isRight(password, saved) {
  const hash = await scrypt(password, saved.salt, 32, work);
  return crypto.timingSafeEqual(hash, saved.hash);
}

const asha = await hashPassword("sunflower");
const ben = await hashPassword("sunflower");
console.log("same hash:", asha.hash.equals(ben.hash));
console.log("sunflower:", await isRight("sunflower", asha));
console.log("Sunflower:", await isRight("Sunflower", asha));
