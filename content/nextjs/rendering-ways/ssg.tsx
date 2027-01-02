// app/ssg/page.tsx
import { getPrice } from "@/lib/db";

export default async function ShoesPage() {
  const price = await getPrice();

  return <p>{price} €</p>;
}
