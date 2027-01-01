int[] nextGreater(int[] values) {
  int[] result = new int[values.length];
  Arrays.fill(result, -1);
  Deque<Integer> waiting = new ArrayDeque<>();
  for (int i = 0; i < values.length; i++) {
    while (!waiting.isEmpty() && values[waiting.peek()] < values[i]) {
      result[waiting.pop()] = values[i];  // @6
    }
    waiting.push(i);  // @8
  }
  return result;  // @10
}
