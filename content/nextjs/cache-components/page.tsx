// app/shoes/page.tsx
import { Suspense } from "react";
import { Cart, Price } from "./parts";

export default function ShoesPage() {
  return (
    <main>
      <h1>Red shoes</h1>
      <Price />
      <Suspense fallback={<p>Loading cart…</p>}>
        <Cart />
      </Suspense>
    </main>
  );
}
