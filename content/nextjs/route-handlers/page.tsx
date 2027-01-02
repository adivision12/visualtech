// app/shop/page.tsx
import { getStock } from "@/lib/stock";

export default async function Page() {
  const { shoes } = await getStock();
  return (
    <main>
      <h1>Red shoes</h1>
      <p>{shoes} pairs left</p>
    </main>
  );
}
