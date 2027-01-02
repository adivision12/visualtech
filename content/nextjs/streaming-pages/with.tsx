// app/shoes/page.tsx, with Suspense
import { Suspense } from "react";
import { Reviews, Similar } from "./parts";

export default function ShoesPage() {
  return (
    <main>
      <h1>Red shoes, 60 €</h1>
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews />
      </Suspense>
      <Suspense fallback={<p>Loading shoes…</p>}>
        <Similar />
      </Suspense>
    </main>
  );
}
