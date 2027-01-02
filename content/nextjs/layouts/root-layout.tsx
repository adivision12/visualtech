// app/layout.tsx
import Link from "next/link";
import type { ReactNode } from "react";

type Props = { children: ReactNode };

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en">
      <body>
        <Link href="/">My shop</Link>
        {children}
      </body>
    </html>
  );
}
