// app/shoes/product.tsx
import { getReviews, getShoe } from "@/lib/db";

export async function Product() {
  const shoe = await getShoe(); // 300 ms
  const reviews = await getReviews(); // 500 ms

  return (
    <section>
      <h2>{shoe.name}</h2>
      <p>{reviews.length} reviews</p>
    </section>
  );
}
