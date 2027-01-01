boolean isValid(String text) {
  Map<Character, Character> partner = Map.of(')', '(', ']', '[', '}', '{');
  Deque<Character> stack = new ArrayDeque<>();
  for (char bracket : text.toCharArray()) {
    if (!partner.containsKey(bracket)) stack.push(bracket);  // @5
    else if (stack.isEmpty() || !stack.pop().equals(partner.get(bracket))) return false;  // @6
  }
  return stack.isEmpty();  // @8
}
