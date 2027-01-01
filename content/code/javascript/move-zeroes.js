function moveZeroes(values) {
  let write = 0;
  for (let read = 0; read < values.length; read++) {
    if (values[read] !== 0) {
      [values[write], values[read]] = [values[read], values[write]];
      write++;
    }
  }
  return values;
}
