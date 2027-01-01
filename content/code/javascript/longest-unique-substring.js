function longestUnique(word) {
  const lastSeen = new Map();
  let start = 0;
  let best = 0;
  for (let end = 0; end < word.length; end++) {
    const letter = word[end];
    if (lastSeen.get(letter) >= start) start = lastSeen.get(letter) + 1;
    lastSeen.set(letter, end);
    best = Math.max(best, end - start + 1);
  }
  return best;
}
