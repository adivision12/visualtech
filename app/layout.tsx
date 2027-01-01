import type { Metadata, Viewport } from "next";
import { Gabarito, Geist, Geist_Mono } from "next/font/google";
import { ArrowHeads } from "@/components/arrow-heads";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "VisualTech: see how code thinks", template: "%s | VisualTech" },
  description: "Learn algorithms and system design by watching them run, one step at a time.",
};

export const viewport: Viewport = { colorScheme: "light dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${gabarito.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <ArrowHeads />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
