function kmpSearch(text, pattern) {
  const jump = buildJumps(pattern);
  let matched = 0;
  for (let i = 0; i < text.length; i++) {
    while (matched > 0 && text[i] !== pattern[matched]) matched = jump[matched - 1];
    if (text[i] === pattern[matched]) matched++;
    if (matched === pattern.length) return i - matched + 1;
  }
  return -1;
}

function buildJumps(pattern) {
  const jump = [0];
  let length = 0;
  for (let i = 1; i < pattern.length; i++) {
    while (length > 0 && pattern[i] !== pattern[length]) length = jump[length - 1];
    if (pattern[i] === pattern[length]) length++;
    jump.push(length);
  }
  return jump;
}
