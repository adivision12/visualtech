function nextPermutation(values) {
  let i = values.length - 2;
  while (i >= 0 && values[i] >= values[i + 1]) i--;
  if (i >= 0) {
    let j = values.length - 1;
    while (values[j] <= values[i]) j--;
    [values[i], values[j]] = [values[j], values[i]];
  }
  const tail = values.splice(i + 1).reverse();
  values.push(...tail);
  return values;
}
