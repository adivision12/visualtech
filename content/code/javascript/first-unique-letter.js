function firstUnique(word) {
  const counts = new Map();
  for (const letter of word) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  for (let i = 0; i < word.length; i++) {
    if (counts.get(word[i]) === 1) return i;
  }
  return -1;
}
