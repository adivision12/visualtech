int evaluate(const vector<string>& tokens) {
  vector<int> stack;
  for (const string& token : tokens) {
    if (token != "+" && token != "-" && token != "*") {
      stack.push_back(stoi(token));  // @5
      continue;
    }
    int right = stack.back();
    stack.pop_back();
    int left = stack.back();
    stack.pop_back();
    if (token == "+") stack.push_back(left + right);  // @10
    else if (token == "-") stack.push_back(left - right);  // @11
    else stack.push_back(left * right);  // @12
  }
  return stack[0];  // @14
}
