// app/menu/menu.ts
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getMenu() {
  "use cache";
  cacheLife("max");
  cacheTag("menu");

  return db.menu.find();
}
