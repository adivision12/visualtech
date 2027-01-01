import assert from "node:assert/strict";
import { test } from "node:test";
import { feedbackLink, readSite } from "./site.ts";

const page = { title: "Two sum", path: "/dsa/important/two-sum" };
const vercel = { VERCEL_PROJECT_PRODUCTION_URL: "a.vercel.app", VERCEL_GIT_REPO_OWNER: "me", VERCEL_GIT_REPO_SLUG: "site" };

test("on Vercel, the address and the repository are known", () => {
  const site = readSite(vercel);
  assert.equal(site.url, "https://a.vercel.app");
  assert.equal(site.code, "https://github.com/me/site");
  const link = new URL(feedbackLink(site, page));
  assert.equal(link.origin + link.pathname, "https://github.com/me/site/issues/new");
  assert.equal(link.searchParams.get("title"), "Two sum: ");
  assert.match(link.searchParams.get("body")!, /https:\/\/a\.vercel\.app\/dsa\/important\/two-sum/);
});

test("own settings win, and a form gets no GitHub fields", () => {
  const site = readSite({ ...vercel, SITE_URL: "https://visual.tech", FEEDBACK_URL: "https://forms.example/1" });
  assert.equal(site.url, "https://visual.tech");
  assert.equal(feedbackLink(site, page), "https://forms.example/1");
});

test("on your own computer, the links still lead to the repository", () => {
  const site = readSite({});
  assert.equal(site.url, "http://localhost:3000");
  assert.equal(new URL(feedbackLink(site, page)).hostname, "github.com");
});
