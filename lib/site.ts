import type { Metadata } from "next";

// Facts about the public site. Vercel fills in its own variables while building.
// `SITE_URL` and `FEEDBACK_URL` replace them, for another host or another way to report.
type Env = Record<string, string | undefined>;

export function readSite(env: Env) {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL;
  const { VERCEL_GIT_REPO_OWNER: owner, VERCEL_GIT_REPO_SLUG: repository } = env;
  const code = owner && repository ? `https://github.com/${owner}/${repository}` : "https://github.com/adivision12/visualtech";
  return {
    name: "VisualTech",
    url: env.SITE_URL || (host ? `https://${host}` : "http://localhost:3000"),
    code,
    feedback: env.FEEDBACK_URL || `${code}/issues/new`,
  };
}

export const site = readSite(process.env);

// Where to report a problem. On GitHub, the page is already filled in.
export function feedbackLink({ feedback, url }: Pick<typeof site, "feedback" | "url">, page: { title: string; path: string; question?: string }) {
  const link = new URL(feedback);
  if (link.hostname === "github.com") {
    link.searchParams.set("title", `${page.title}: `);
    link.searchParams.set("body", `Page: ${new URL(page.path, url)}\n\n${page.question ?? "What is wrong or hard to understand?"}\n`);
  }
  return link.href;
}

type Page = { title: string; description: string; path: string };

// What search engines and shared links show. Pages would otherwise replace each other's settings.
export const pageMetadata = ({ title, description, path }: Page): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: site.name, type: "website" },
});
