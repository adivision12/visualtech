function singleNumber(values) {
  let result = 0;
  for (const value of values) {
    result = result ^ value;
  }
  return result;
}
