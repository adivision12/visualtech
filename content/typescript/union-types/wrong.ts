function show(id: string | number) {
  return "No. " + id.trim();
}

show(true);

type Size = "small" | "medium" | "large";

function priceOf(size: Size) {
  if (size === "lagre") return 5;
  return 3;
}

priceOf("big");
