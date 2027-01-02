import Link from "next/link";
import { readyLessons, subjectGroups } from "@/lib/catalog";
import { pathKinds, pathsOf } from "@/lib/paths";
import { Logo } from "./logo";
import { MenuPanel, NavLink } from "./menu-panel";
import { DueCount } from "./revision";
import { SearchButton } from "./search-button";
import { SubjectIcon } from "./subject-icon";

const links = [
  { name: "Paths", href: "/paths" },
  { name: "Roadmap", href: "/roadmap" },
  { name: "About", href: "/about" },
];

const bar = "min-h-11 items-center rounded-lg px-3 font-medium whitespace-nowrap hover:bg-soft";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-8">
        <Link href="/" className="py-2">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <button type="button" popoverTarget="learn-menu" className={`${bar} hidden gap-2 lg:flex`}>
            Learn
            <Chevron />
          </button>
          <MenuPanel id="learn-menu" label="Learn">
            <LearnMenu />
          </MenuPanel>
          {links.map(({ name, href }) => (
            <NavLink key={href} href={href} className={`${bar} hidden lg:flex`}>
              {name}
            </NavLink>
          ))}
          <NavLink href="/revise" className={`${bar} hidden lg:flex`}>
            Revise
            <DueCount />
          </NavLink>
          <SearchButton />
          <Link href="/paths" className="button button-main h-10! px-4! max-sm:hidden sm:ml-2">
            Start learning
          </Link>
          <button type="button" popoverTarget="site-menu" className={`${bar} flex gap-2 lg:hidden`}>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 stroke-current stroke-2" strokeLinecap="round">
              <path d="M3 5h14M3 10h14M3 15h14" />
            </svg>
            Menu
          </button>
          <MenuPanel id="site-menu" label="Menu">
            <LearnMenu />
            <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 px-5 pb-6 font-medium sm:px-8">
              {[...links, { name: "Revise today", href: "/revise" }].map(({ name, href }) => (
                <li key={href} className="border-t border-line">
                  <NavLink href={href} className="block py-3">
                    {name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </MenuPanel>
        </nav>
      </div>
    </header>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m2 4 4 4 4-4" />
    </svg>
  );
}

function LearnMenu() {
  return (
    <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-6 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:py-8">
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
        {subjectGroups.map(({ name, subjects }) => (
          <div key={name}>
            <h2 className="font-semibold">{name}</h2>
            <ul className="mt-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-2">
              {subjects.map((subject) => (
                <li key={subject.slug}>
                  <NavLink href={`/${subject.slug}`} className="-mx-2 flex items-center gap-3 rounded-lg p-2 hover:bg-soft">
                    <SubjectIcon slug={subject.slug} />
                    <span className="min-w-0">
                      <span className="block leading-tight font-medium">{subject.name}</span>
                      <span className="block text-sm text-muted">{subject.levels.flatMap(readyLessons).length} lessons</span>
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-8 gap-y-5 lg:border-l lg:border-line lg:pl-10">
        {pathKinds.slice(0, 2).map(({ kind, name }) => (
          <div key={kind}>
            <h2 className="font-semibold">{name}</h2>
            <ul className="mt-1">
              {pathsOf(kind).map(({ slug, name }) => (
                <li key={slug}>
                  <NavLink href={`/paths/${slug}`} className="block py-1.5 text-muted underline-offset-4 hover:text-ink hover:underline">
                    {name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
