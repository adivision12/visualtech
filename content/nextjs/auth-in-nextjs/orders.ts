// lib/orders.ts
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./database";

async function getUser() {
  const id = (await cookies()).get("session")?.value;
  const user = id && (await db.userOfSession(id));
  if (!user) redirect("/login");
  return user;
}

export async function getOrders() {
  const user = await getUser();
  return db.ordersOf(user.id);
}

export async function cancelOrder(id: number) {
  const user = await getUser();
  const order = await db.order(id);
  if (order?.userId !== user.id) {
    throw new Error("Not your order");
  }
  await db.cancel(id);
}
