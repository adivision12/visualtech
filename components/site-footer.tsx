import Link from "next/link";
import type { ReactNode } from "react";
import { subjects } from "@/lib/catalog";
import { comingSubjects } from "@/lib/coming";
import { pathsOf } from "@/lib/paths";
import { feedbackLink, site } from "@/lib/site";
import { contactEmail, followLinks } from "@/lib/to-update";
import { Logo } from "./logo";
import { DueCount } from "./revision";

const link = "inline-block py-1.5 text-stage-muted underline-offset-4 hover:text-stage-ink hover:underline";

// Empty links are left out until there is a real address.
const follow = followLinks.filter(({ href }) => href);

export function SiteFooter() {
  return (
    <footer className="bg-stage-deep text-stage-ink">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 sm:px-8 md:grid-cols-4 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
        <div className="col-span-2 md:col-span-4 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-[34ch] text-stage-muted">See how tech works, one step at a time. Free, and without a login.</p>
        </div>
        <Group title="Learn">
          {subjects.map(({ slug, name }) => (
            <li key={slug}>
              <Link href={`/${slug}`} className={link}>
                {name}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/revise" className={link}>
              Revise today
              <DueCount />
            </Link>
          </li>
        </Group>
        <Group title="Roadmaps and paths">
          {[...pathsOf("job"), ...pathsOf("interview")].map(({ slug, name }) => (
            <li key={slug}>
              <Link href={`/paths/${slug}`} className={link}>
                {name}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/paths" className={`${link} underline`}>
              All paths
            </Link>
          </li>
        </Group>
        <Group title="Coming soon">
          {comingSubjects.slice(0, 4).map(({ name }) => (
            <li key={name} className="py-1.5 text-stage-muted">
              {name}
            </li>
          ))}
          <li>
            <Link href="/roadmap" className={`${link} underline`}>
              All plans
            </Link>
          </li>
        </Group>
        <Group title="VisualTech">
          <li>
            <Link href="/about" className={link}>
              About
            </Link>
          </li>
          <li>
            <a href={feedbackLink(site, { title: "Feedback", path: "/" })} className={link}>
              Send feedback
            </a>
          </li>
          <li>
            <a href={site.code} className={link}>
              Code on GitHub
            </a>
          </li>
          <li>
            <Link href="/privacy" className={link}>
              Privacy
            </Link>
          </li>
          {contactEmail && (
            <li>
              <a href={`mailto:${contactEmail}`} className={link}>
                Write to us
              </a>
            </li>
          )}
        </Group>
      </div>
      <div className="border-t border-stage-line/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-5 text-stage-muted sm:px-8">
          <p>© 2027 VisualTech</p>
          {follow.length > 0 && (
            <ul aria-label="Follow us" className="flex flex-wrap gap-x-6 gap-y-1">
              {follow.map(({ name, href }) => (
                <li key={name}>
                  <a href={href} className={link}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-2">{children}</ul>
    </div>
  );
}
