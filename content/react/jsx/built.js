import { jsx, jsxs } from "react/jsx-runtime";

export default function App() {
  const title = jsx("h1", { children: "Inbox" });
  console.log(typeof title);

  const badge = jsx(Badge, { count: 2 });
  console.log("badge is ready");

  const look = () => {
    console.log(typeof title.type);
    console.log(typeof badge.type);
  };
  return jsxs("main", {
    children: [
      title,
      badge,
      jsx("button", {
        onClick: look,
        children: "Look inside",
      }),
    ],
  });
}

function Badge({ count }) {
  console.log("Badge runs");
  return jsxs("p", { children: [count, " new"] });
}
