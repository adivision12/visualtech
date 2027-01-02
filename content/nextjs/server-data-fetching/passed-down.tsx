// app/shoes/product.tsx
import { Suspense } from "react";
import { getReviews, getShoe } from "@/lib/db";

export async function Product() {
  const reviews = getReviews(); // no await
  const shoe = await getShoe();

  return (
    <section>
      <h2>{shoe.name}</h2>
      <Suspense fallback={<p>Loading…</p>}>
        <Reviews list={reviews} />
      </Suspense>
    </section>
  );
}

async function Reviews({ list }: { list: Promise<string[]> }) {
  const reviews = await list;
  return <p>{reviews.length} reviews</p>;
}
