// app/ssr/page.tsx
import { connection } from "next/server";
import { getPrice } from "@/lib/db";

export default async function ShoesPage() {
  await connection(); // wait for a visitor
  const price = await getPrice();

  return <p>{price} €</p>;
}
