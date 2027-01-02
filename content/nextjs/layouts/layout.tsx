// app/shop/layout.tsx
import Link from "next/link";
import type { ReactNode } from "react";

type Props = { children: ReactNode };

export default function ShopLayout({ children }: Props) {
  return (
    <section>
      <input placeholder="Search" />
      <Link href="/shop/shoes">Shoes</Link>
      <Link href="/shop/bags">Bags</Link>
      {children}
    </section>
  );
}
