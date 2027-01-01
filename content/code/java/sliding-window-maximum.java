List<Integer> windowMaximums(int[] values, int size) {
  Deque<Integer> queue = new ArrayDeque<>();
  List<Integer> result = new ArrayList<>();
  for (int i = 0; i < values.length; i++) {
    if (!queue.isEmpty() && queue.peekFirst() <= i - size) queue.removeFirst();
    while (!queue.isEmpty() && values[queue.peekLast()] <= values[i]) queue.removeLast();
    queue.addLast(i);  // @7
    if (i >= size - 1) result.add(values[queue.peekFirst()]);  // @8
  }
  return result;  // @10
}
