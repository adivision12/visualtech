import type { Subject } from "../catalog.ts";

export const nextjs: Subject = {
  slug: "nextjs",
  name: "Next.js",
  shortName: "Next.js",
  about: "See where a page is made: in advance, on the server, or in the browser.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "Pages from files, and code that runs in two places.",
      topics: [
        {
          name: "Pages from files",
          about: "A folder is a part of the address.",
          lessons: [
            { slug: "file-routing", title: "Files become pages", keywords: "app router page.tsx folder route group", summary: "Make a folder and a page file, and the address exists." },
            { slug: "layouts", title: "Layouts", keywords: "layout.tsx nested template persist state", summary: "The frame stays, and only the page inside it changes." },
            { slug: "dynamic-routes", title: "Dynamic routes", keywords: "slug params generateStaticParams brackets", summary: "One file for a thousand products." },
            { slug: "link-and-prefetch", title: "Links that are already there", keywords: "next/link prefetch client navigation router", summary: "Next.js loads the page before you click." },
            { slug: "loading-and-errors", title: "Loading and errors", keywords: "loading.tsx error.tsx not-found suspense", summary: "One file for waiting, one for failing, and one for not found." },
          ],
        },
        {
          name: "Server and browser",
          about: "Some components never leave the server.",
          lessons: [
            { slug: "server-components", title: "Server Components", keywords: "rsc react server components bundle secret", summary: "They run on the server, and the browser only gets the result." },
            { slug: "client-components", title: "Client Components", keywords: "use client boundary interactive serializable props", summary: "Everything that reacts to a click needs JavaScript in the browser." },
            { slug: "hydration", title: "Hydration", keywords: "mismatch html interactive window date", summary: "The page is there first, and then it wakes up." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "When a page is made, where its data comes from, and how it stays fresh.",
      topics: [
        {
          name: "Where a page is made",
          about: "The same page, made at a different moment.",
          lessons: [
            { slug: "rendering-ways", title: "CSR, SSR, SSG and ISR", keywords: "client server static incremental rendering comparison", summary: "Four moments to build a page, and what each one costs." },
            { slug: "static-and-dynamic", title: "What makes a page dynamic", keywords: "cookies headers searchParams prerender request", summary: "One call to cookies() changes when a page can be made." },
            { slug: "streaming-pages", title: "Streaming with Suspense", keywords: "suspense stream chunks ttfb slow", summary: "Send what is ready. The slow part follows." },
            { slug: "cache-components", title: "Static shell, fresh holes", keywords: "ppr partial prerendering cacheComponents use cache", summary: "One page with a part made in advance and a part made now." },
          ],
        },
        {
          name: "Data that stays fresh",
          about: "Load it once, keep it, and know when to throw it away.",
          lessons: [
            { slug: "server-data-fetching", title: "Load data on the server", keywords: "waterfall parallel promise.all async component", summary: "Two requests after each other, or both at once." },
            { slug: "use-cache", title: "Keep a result with use cache", keywords: "cacheLife cache key stale revalidate", summary: "The first visitor waits. The next ones do not." },
            { slug: "revalidation", title: "Make old data new", keywords: "revalidateTag updateTag revalidatePath cacheTag", summary: "Put a name on your data, and refresh it by that name." },
            { slug: "server-actions", title: "Server Actions", keywords: "use server form mutation function post", summary: "Call a function on the server from a button." },
            { slug: "route-handlers", title: "Route handlers", keywords: "api route.ts GET POST webhook", summary: "An address that answers with data and not with a page." },
          ],
        },
      ],
    },
    {
      slug: "advanced",
      name: "Advanced",
      about: "Guard it, make it fast, and put it online.",
      topics: [
        {
          name: "Ready for real users",
          about: "What a real app needs besides its pages.",
          lessons: [
            { slug: "proxy", title: "Proxy, before the page", keywords: "middleware proxy.ts redirect rewrite matcher", summary: "A small function that sees the request first." },
            { slug: "auth-in-nextjs", title: "Log in and protect a page", keywords: "authentication session cookie data access layer authorization", summary: "Check the person close to the data, not only at the door." },
            { slug: "environment-secrets", title: "Secrets and public values", keywords: "env NEXT_PUBLIC environment variables leak server-only", summary: "One prefix decides if the whole world can read it." },
            { slug: "image-and-font", title: "Images and fonts", keywords: "next/image next/font layout shift cls lcp lazy", summary: "Keep the place free, and nothing jumps." },
            { slug: "metadata-and-seo", title: "Titles and previews", keywords: "metadata generateMetadata open graph sitemap seo", summary: "What a search engine and a chat app see of your page." },
            { slug: "build-and-deploy", title: "Build and deploy", keywords: "next build start vercel docker cdn output", summary: "What happens between git push and a page that is online." },
          ],
        },
      ],
    },
  ],
};
