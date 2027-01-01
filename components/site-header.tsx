import Link from "next/link";
import { SearchButton } from "./search-button";

const links = [
  { name: "Paths", href: "/paths", isWide: true }, // on phones, the home page and the footer lead there
  { name: "DSA", href: "/dsa" },
  { name: "JavaScript", short: "JS", href: "/javascript" },
  { name: "System design", short: "Systems", href: "/system-design" },
];

export function SiteHeader() {
  return (
    <header className="bg-stage-deep text-stage-ink">
      <div className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2 py-2 font-display text-lg min-[375px]:text-xl font-bold sm:text-2xl">
          <span aria-hidden="true" className="flex items-end gap-0.75">
            <span className="h-3 w-2 rounded-xs bg-idle" />
            <span className="h-6 w-2 rounded-xs bg-active" />
            <span className="h-4.5 w-2 rounded-xs bg-done" />
          </span>
          VisualTech
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 text-[0.8125rem] min-[375px]:gap-3 min-[375px]:text-sm sm:gap-8 sm:text-base">
          <SearchButton />
          {links.map(({ name, short, href, isWide }) => (
            <Link key={href} href={href} aria-label={name} className={`py-3 font-medium whitespace-nowrap underline-offset-4 hover:underline ${isWide ? "max-sm:hidden" : ""}`}>
              {short ? (
                <>
                  <span className="sm:hidden">{short}</span>
                  <span className="max-sm:hidden">{name}</span>
                </>
              ) : (
                name
              )}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
