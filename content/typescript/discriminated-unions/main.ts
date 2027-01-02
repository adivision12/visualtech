export type Page =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; posts: string[] };

function show(page: Page) {
  switch (page.status) {
    case "loading":
      return "Loading";
    case "error":
      return `Sorry: ${page.message}`;
    case "success":
      return `Posts: ${page.posts.join(", ")}`;
  }
}

const message = "offline";
const posts = ["Tea", "Bread"];
console.log(show({ status: "loading" }));
console.log(show({ status: "error", message }));
console.log(show({ status: "success", posts }));
