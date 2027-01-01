function threeSum(values) {
  values.sort((a, b) => a - b);
  const triples = [];
  for (let i = 0; i < values.length - 2; i++) {
    if (i > 0 && values[i] === values[i - 1]) continue;
    let left = i + 1;
    let right = values.length - 1;
    while (left < right) {
      const sum = values[i] + values[left] + values[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        triples.push([values[i], values[left], values[right]]);
        left++;
        while (left < right && values[left] === values[left - 1]) left++;
      }
    }
  }
  return triples;
}
