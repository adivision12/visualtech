import Link from "next/link";

type BreadcrumbsProps = { links: { name: string; href: string }[] };

// The way back up, for example: Data structures and algorithms / Fundamentals
export function Breadcrumbs({ links }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="flex flex-wrap items-center gap-x-2">
        {links.map(({ name, href }, index) => (
          <li key={href} className="flex items-center gap-x-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted">
                /
              </span>
            )}
            <Link href={href} className="inline-block py-2 underline underline-offset-4">
              {name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
