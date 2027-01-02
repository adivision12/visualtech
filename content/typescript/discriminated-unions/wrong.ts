import type { Page } from "./main.ts";

type Loose = {
  loading: boolean;
  error?: string;
  posts?: string[];
};
const odd: Loose = {
  loading: true, error: "offline",
};

const posts = ["Tea", "Bread"];
const page: Page = { status: "loading", posts };

function count(page: Page) {
  return page.posts.length;
}

function title(page: Page): string {
  switch (page.status) {
    case "loading": return "Loading";
    case "success": return "Posts";
  }
}
