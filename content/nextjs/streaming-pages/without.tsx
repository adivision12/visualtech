// app/shoes/page.tsx
import { Reviews, Similar } from "./parts";

export default function ShoesPage() {
  return (
    <main>
      <h1>Red shoes, 60 €</h1>
      <Reviews />
      <Similar />
    </main>
  );
}
