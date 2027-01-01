class Queue {
  private final Deque<Integer> items = new ArrayDeque<>();  // @2

  void enqueue(int value) {
    items.addLast(value);  // @5
  }

  int dequeue() {
    return items.removeFirst();  // @9
  }

  int peek() {
    return items.getFirst();  // @13
  }
}
