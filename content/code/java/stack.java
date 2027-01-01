class Stack {
  private final List<Integer> items = new ArrayList<>();  // @2

  void push(int value) {
    items.add(value);  // @5
  }

  int pop() {
    return items.remove(items.size() - 1);  // @9
  }

  int peek() {
    return items.get(items.size() - 1);  // @13
  }
}
