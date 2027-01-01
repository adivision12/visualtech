function longestIncreasing(numbers) {
  const length = [];
  for (let i = 0; i < numbers.length; i++) {
    length[i] = 1;
    for (let j = 0; j < i; j++) {
      if (numbers[j] >= numbers[i]) continue;
      length[i] = Math.max(length[i], length[j] + 1);
    }
  }
  return Math.max(...length);
}
