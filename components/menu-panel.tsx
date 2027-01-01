"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type MenuPanelProps = { id: string; label: string; children: ReactNode };

// The browser opens and closes it: a second press, Escape or a click beside it.
export function MenuPanel({ id, label, children }: MenuPanelProps) {
  return (
    <div id={id} popover="auto" role="group" aria-label={label} className="menu-panel">
      {children}
    </div>
  );
}

type NavLinkProps = { href: string; className: string; children: ReactNode };

// Shows where you are, and closes the panel it is in.
export function NavLink({ href, className, children }: NavLinkProps) {
  const path = usePathname();
  return (
    <Link
      href={href}
      aria-current={path === href ? "page" : undefined}
      onClick={(event) => event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()}
      className={`${className} aria-[current=page]:text-accent aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-6`}
    >
      {children}
    </Link>
  );
}
