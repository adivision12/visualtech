bool isValid(const string& text) {
  unordered_map<char, char> partner = {{')', '('}, {']', '['}, {'}', '{'}};
  vector<char> stack;
  for (char bracket : text) {
    if (!partner.count(bracket)) {  // @5
      stack.push_back(bracket);  // @5
    } else {
      if (stack.empty() || stack.back() != partner[bracket]) return false;  // @6
      stack.pop_back();
    }
  }
  return stack.empty();  // @8
}
