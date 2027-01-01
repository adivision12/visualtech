function removeDuplicates(values) {
  let write = 1;
  for (let read = 1; read < values.length; read++) {
    if (values[read] !== values[read - 1]) {
      values[write] = values[read];
      write++;
    }
  }
  return values.slice(0, write);
}
