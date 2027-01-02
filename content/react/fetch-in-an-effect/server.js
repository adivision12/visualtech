// A pretend server. The answer for Asha takes longer.
export function load(name) {
  const time = name === "Asha" ? 3000 : 1000;
  const photos = `photos of ${name}`;
  return new Promise((done) => setTimeout(done, time, photos));
}
