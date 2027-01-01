int evaluate(String[] tokens) {
  Deque<Integer> stack = new ArrayDeque<>();
  for (String token : tokens) {
    if (!List.of("+", "-", "*").contains(token)) {
      stack.push(Integer.parseInt(token));  // @5
      continue;
    }
    int right = stack.pop();
    int left = stack.pop();
    if (token.equals("+")) stack.push(left + right);  // @10
    else if (token.equals("-")) stack.push(left - right);  // @11
    else stack.push(left * right);  // @12
  }
  return stack.peek();  // @14
}
