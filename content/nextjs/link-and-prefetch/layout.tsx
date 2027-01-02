// app/layout.tsx
import Link from "next/link";
import type { ReactNode } from "react";

type Props = { children: ReactNode };

export default function Layout({ children }: Props) {
  return (
    <html lang="en">
      <body>
        <input placeholder="Search" />
        <Link href="/shoes">Shoes</Link>
        <a href="/bags">Bags</a>
        {children}
      </body>
    </html>
  );
}
