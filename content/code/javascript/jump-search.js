function jumpSearch(values, target) {
  const jump = Math.floor(Math.sqrt(values.length));
  let start = 0;
  while (start + jump < values.length && values[start + jump] <= target) {
    start += jump;
  }
  for (let i = start; i < values.length && i <= start + jump; i++) {
    if (values[i] === target) return i;
  }
  return -1;
}
