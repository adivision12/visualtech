function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  const counts = new Map();
  for (const letter of a) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  for (const letter of b) {
    if (!counts.get(letter)) return false;
    counts.set(letter, counts.get(letter) - 1);
  }
  return true;
}
