class Stack {
  vector<int> items;  // @2

 public:
  void push(int value) {
    items.push_back(value);  // @5
  }

  int pop() {
    int value = items.back();  // @9
    items.pop_back();  // @9
    return value;  // @9
  }

  int peek() {
    return items.back();  // @13
  }
};
