// app/search/search.ts
import { cacheLife } from "next/cache";
import { db } from "@/lib/db";

export async function search(word: string) {
  "use cache";
  cacheLife("minutes");

  console.log("database:", word);
  return db.products.find(word); // 1 second
}
