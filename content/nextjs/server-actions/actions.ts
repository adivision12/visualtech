// app/reviews/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { saveReview } from "@/lib/reviews";
import { getUser } from "@/lib/user";

export async function addReview(form: FormData) {
  const user = await getUser();
  if (!user) throw new Error("Please log in");

  const text = String(form.get("text")).trim();
  if (text === "" || text.length > 200) return;

  await saveReview(user.id, text);
  revalidatePath("/reviews");
}
