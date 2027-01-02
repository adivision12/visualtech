// app/menu/actions.ts
"use server";
import { updateTag } from "next/cache";
import { db } from "@/lib/db";

export async function changePrice(form: FormData) {
  const price = Number(form.get("price"));
  await db.menu.save({ tea: price });

  updateTag("menu");
}
