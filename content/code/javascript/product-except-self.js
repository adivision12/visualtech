function productExceptSelf(values) {
  const result = new Array(values.length).fill(1);
  let before = 1;
  for (let i = 0; i < values.length; i++) {
    result[i] = before;
    before *= values[i];
  }
  let after = 1;
  for (let i = values.length - 1; i >= 0; i--) {
    result[i] *= after;
    after *= values[i];
  }
  return result;
}
