import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <nav aria-label="More" className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 px-5 py-4 text-muted sm:px-8">
        <Link href="/about" className="py-2 underline-offset-4 hover:underline">
          About VisualTech
        </Link>
        {site.code && (
          <a href={site.code} className="py-2 underline-offset-4 hover:underline">
            Code on GitHub
          </a>
        )}
      </nav>
    </footer>
  );
}
