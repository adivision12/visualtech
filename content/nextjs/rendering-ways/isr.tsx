// app/isr/page.tsx
import { getPrice } from "@/lib/db";

export const revalidate = 60; // seconds

export default async function ShoesPage() {
  const price = await getPrice();

  return <p>{price} €</p>;
}
