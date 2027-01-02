// app/shoes/parts.tsx
import { connection } from "next/server";
import { getReviews, getSimilar } from "@/lib/db";

export async function Reviews() {
  await connection(); // at each visit
  const reviews = await getReviews(); // slow
  return <p>{reviews.length} reviews</p>;
}

export async function Similar() {
  await connection();
  const shoes = await getSimilar(); // less slow
  return <p>Also: {shoes.join(", ")}</p>;
}
