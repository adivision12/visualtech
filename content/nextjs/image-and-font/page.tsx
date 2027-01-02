// app/shoes/page.tsx
import Image from "next/image";

export default function Page() {
  return (
    <main>
      <h1>Red shoes</h1>
      <Image
        src="/shoes.jpg"
        alt="Red shoes"
        width={600}
        height={400}
        loading="eager"
        fetchPriority="high"
      />
      <p>Light shoes for long days.</p>
      <button>Buy</button>

      <h2>In the box</h2>
      <Image
        src="/box.jpg"
        alt="Shoes in their box"
        width={600}
        height={400}
      />
    </main>
  );
}
