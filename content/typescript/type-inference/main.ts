let theme = "dark";
const start = "dark";

const page = { theme: "dark" };
const safe = { theme: "dark" } as const;

theme = "blue";
page.theme = "blue";
console.log(theme, page.theme);
console.log(start, safe.theme);

const sizes = [12, 16];
const bigger = sizes.map((size) => size * 2);
console.log(bigger.join(" "));
