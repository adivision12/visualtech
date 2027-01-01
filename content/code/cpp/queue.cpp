class Queue {
  deque<int> items;  // @2

 public:
  void enqueue(int value) {
    items.push_back(value);  // @5
  }

  int dequeue() {
    int value = items.front();  // @9
    items.pop_front();  // @9
    return value;  // @9
  }

  int peek() {
    return items.front();  // @13
  }
};
