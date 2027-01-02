// app/api/supplier/route.ts
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const { price } = await request.json();
  await db.menu.save({ tea: price });

  revalidateTag("menu", "max");
  return Response.json({ ok: true });
}
