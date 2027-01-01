function nextGreater(values) {
  const result = new Array(values.length).fill(-1);
  const waiting = [];
  for (let i = 0; i < values.length; i++) {
    while (waiting.length && values[waiting.at(-1)] < values[i]) {
      result[waiting.pop()] = values[i];
    }
    waiting.push(i);
  }
  return result;
}
