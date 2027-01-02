type JumpLinksProps = { label: string; className: string; links: { name: string; href: string; note?: string | number }[] };

export const idOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");

// Below the head of a long page: every section, one click away. On a phone it is one row to swipe.
export function JumpLinks({ label, className, links }: JumpLinksProps) {
  return (
    <nav aria-label={label} className="border-b border-line bg-surface">
      <ul className={`${className} flex gap-x-7 overflow-x-auto py-2 sm:flex-wrap`}>
        {links.map(({ name, href, note }) => (
          <li key={href} className="shrink-0">
            <a href={href} className="inline-block py-2 font-medium underline-offset-4 hover:underline">
              {name} {note !== undefined && <span className="font-normal text-muted">{note}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
