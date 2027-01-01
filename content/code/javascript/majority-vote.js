function majority(values) {
  let candidate = values[0];
  let votes = 0;
  for (const value of values) {
    if (votes === 0) candidate = value;
    if (value === candidate) votes++;
    else votes--;
  }
  return candidate;
}
