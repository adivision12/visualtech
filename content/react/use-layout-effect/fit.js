// Too wide for the badge? Then only the first name.
export function fit(badge) {
  console.log("measure");
  const { width } = badge.getBoundingClientRect();
  const end = performance.now() + 300;
  while (performance.now() < end); // like a slow phone
  const [first] = badge.textContent.split(" ");
  return width > 150 ? first : badge.textContent;
}
