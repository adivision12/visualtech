// app/layout.tsx
import localFont from "next/font/local";

const geist = localFont({ src: "./geist.woff2" });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={geist.className}>
      <body>{children}</body>
    </html>
  );
}
