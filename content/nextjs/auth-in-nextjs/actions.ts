// app/login/actions.ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, startSession } from "@/lib/database";

export async function login(form: FormData) {
  const user = await checkPassword(form);
  if (!user) return;

  const id = await startSession(user.id);
  (await cookies()).set("session", id, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
  });
  redirect("/orders");
}
