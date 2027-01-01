int[] productExceptSelf(int[] values) {
  int[] result = new int[values.length];  // @2
  Arrays.fill(result, 1);  // @2
  int before = 1;
  for (int i = 0; i < values.length; i++) {
    result[i] = before;  // @5
    before *= values[i];
  }
  int after = 1;
  for (int i = values.length - 1; i >= 0; i--) {
    result[i] *= after;  // @10
    after *= values[i];
  }
  return result;  // @13
}
