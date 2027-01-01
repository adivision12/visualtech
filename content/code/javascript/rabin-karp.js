function rabinKarp(text, pattern) {
  const size = pattern.length;
  if (size > text.length) return -1;
  const code = (letter) => letter.charCodeAt(0) - 96;
  let wanted = 0;
  let sum = 0;
  for (let i = 0; i < size; i++) {
    wanted += code(pattern[i]);
    sum += code(text[i]);
  }
  for (let start = 0; start + size <= text.length; start++) {
    if (sum === wanted && text.slice(start, start + size) === pattern) return start;
    if (start + size < text.length) sum += code(text[start + size]) - code(text[start]);
  }
  return -1;
}
