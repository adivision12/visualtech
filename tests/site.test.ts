// Starts the built site and visits it like a browser would. Run `npm run build` first.
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer, type AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { paths } from "../lib/paths.ts";
import { readyLessons, subjects } from "../lib/catalog.ts";
import { tourSubjects } from "../features/tour/lessons.ts";

let server: ChildProcess;
let site: string;

async function findFreePort() {
  const probe = createServer().listen(0);
  await once(probe, "listening");
  const { port } = probe.address() as AddressInfo;
  probe.close();
  await once(probe, "close");
  return port;
}

before(async () => {
  const port = await findFreePort();
  site = `http://localhost:${port}`;
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", `${port}`], {
    stdio: "ignore",
  });
  for (let tries = 0; tries < 100; tries++) {
    if (server.exitCode !== null) throw new Error("The site did not start. Run `npm run build` first.");
    if (await fetch(site).catch(() => null)) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("The site took too long to start.");
});

after(() => {
  server.kill();
});

const readable = (html: string) =>
  html.replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'").replaceAll("&amp;", "&").trim();

async function visit(path: string) {
  const response = await fetch(site + path);
  const html = await response.text();
  return {
    status: response.status,
    headings: [...html.matchAll(/<h1[^>]*>([^]*?)<\/h1>/g)].map(([, text]) => readable(text)),
    title: readable(/<title>([^]*?)<\/title>/.exec(html)?.[1] ?? ""),
    description: /<meta name="description" content="([^"]*)"/.exec(html)?.[1],
    canonical: /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1],
    picture: /<meta property="og:image" content="([^"]*)"/.exec(html)?.[1],
    card: /<meta name="twitter:card" content="([^"]*)"/.exec(html)?.[1],
    links: [...html.matchAll(/<a[^>]*\shref="(\/[^"#?]*)/g)].map(([, href]) => href),
  };
}

// The subjects that are told as code tours have all their interview questions on one page.
const withInterview: readonly string[] = tourSubjects;

const pages = [
  ...paths.map(({ slug, name }) => ({ path: `/paths/${slug}`, heading: name })),
  ...subjects.flatMap((subject) => [
    { path: `/${subject.slug}`, heading: subject.name },
    ...(withInterview.includes(subject.slug) ? [{ path: `/${subject.slug}/interview`, heading: `${subject.shortName} interview questions` }] : []),
    ...subject.levels.flatMap((level) => [
      { path: `/${subject.slug}/${level.slug}`, heading: level.name },
      ...readyLessons(level).map(({ slug, title }) => ({
        path: `/${subject.slug}/${level.slug}/${slug}`,
        heading: title,
      })),
    ]),
  ]),
];

const allPaths = ["/", "/about", "/roadmap", "/privacy", "/paths", "/revise", ...pages.map(({ path }) => path)];

test("every page opens with its own heading, title and description", async () => {
  const titles = new Set<string>();
  for (const { path, heading } of pages) {
    const page = await visit(path);
    assert.equal(page.status, 200, path);
    assert.deepEqual(page.headings, [heading], path);
    assert.ok(page.title.startsWith(heading) && page.title.endsWith("| VisualTech"), page.title);
    assert.ok(page.description, `${path} has no description`);
    titles.add(page.title);
  }
  assert.equal(titles.size, pages.length, "two pages share a title");
});

test("following links from the home page reaches every page, and none is broken", async () => {
  const seen = new Set(["/"]);
  for (const path of seen) {
    const { status, links } = await visit(path);
    assert.equal(status, 200, `broken link to ${path}`);
    links.forEach((link) => seen.add(link));
  }
  assert.deepEqual([...seen].toSorted(), allPaths.toSorted());
});

const pathOf = (url: string) => new URL(url).pathname;

test("search engines find every page", async () => {
  const robots = await (await fetch(`${site}/robots.txt`)).text();
  assert.match(robots, /^Sitemap: https?:.*\/sitemap\.xml$/m);
  const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]*)/g)].map(([, url]) => pathOf(url));
  assert.deepEqual(listed.toSorted(), allPaths.toSorted());
});

test("every page has one address and its own picture for shared links", async () => {
  const pictures = new Set<string>();
  await Promise.all(
    allPaths.map(async (path) => {
      const page = await visit(path);
      assert.equal(pathOf(page.canonical!), path);
      assert.equal(page.card, "summary_large_image", path);
      assert.ok(page.picture, `${path} has no picture`);
      const { pathname, search } = new URL(page.picture);
      const response = await fetch(site + pathname + search);
      assert.equal(response.headers.get("content-type"), "image/png", path);
      assert.ok((await response.arrayBuffer()).byteLength > 5000, path);
      pictures.add(pathname);
    }),
  );
  assert.equal(pictures.size, allPaths.length);
});

test("old addresses lead to the new ones and keep the chosen view", async () => {
  const locationOf = async (path: string) => {
    const response = await fetch(site + path, { redirect: "manual" });
    assert.equal(response.status, 308, path);
    return response.headers.get("location")?.replace(site, "");
  };
  assert.equal(await locationOf("/lessons"), "/dsa");
  assert.equal(await locationOf("/lessons/stack?view=watch"), "/dsa/fundamentals/stack?view=watch");
});

test("unknown addresses are real 404 pages", async () => {
  for (const path of [
    "/nope",
    "/dsa/nope",
    "/dsa/fundamentals/nope",
    "/dsa/important/stack", // a real lesson, but in another level
    "/system-design/advanced/leader-election", // planned, so it has no page yet
  ]) {
    assert.equal((await visit(path)).status, 404, path);
  }
});
