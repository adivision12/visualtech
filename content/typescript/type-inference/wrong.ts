function show(theme: "dark" | "light") {
  console.log(theme);
}

let theme = "dark";
const start = "dark";
const page = { theme: "dark" };
const safe = { theme: "dark" } as const;

show(start);
show(theme);
show(page.theme);
show(safe.theme);

function double(size) {
  return size * 2;
}
