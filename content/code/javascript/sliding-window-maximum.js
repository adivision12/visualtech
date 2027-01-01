function windowMaximums(values, size) {
  const queue = [];
  const result = [];
  for (let i = 0; i < values.length; i++) {
    if (queue[0] <= i - size) queue.shift();
    while (queue.length && values[queue.at(-1)] <= values[i]) queue.pop();
    queue.push(i);
    if (i >= size - 1) result.push(values[queue[0]]);
  }
  return result;
}
