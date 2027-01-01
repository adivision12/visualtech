int[] removeDuplicates(int[] values) {
  int write = 1;  // @2
  for (int read = 1; read < values.length; read++) {
    if (values[read] != values[read - 1]) {  // @4
      values[write] = values[read];  // @5
      write++;
    }
  }
  return Arrays.copyOf(values, write);  // @9
}
