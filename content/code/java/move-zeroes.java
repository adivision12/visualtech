int[] moveZeroes(int[] values) {
  int write = 0;
  for (int read = 0; read < values.length; read++) {
    if (values[read] != 0) {  // @4
      int temp = values[write];  // @5
      values[write] = values[read];  // @5
      values[read] = temp;  // @5
      write++;
    }
  }
  return values;  // @9
}
