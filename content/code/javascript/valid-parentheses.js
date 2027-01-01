function isValid(text) {
  const partner = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const bracket of text) {
    if (!partner[bracket]) stack.push(bracket);
    else if (stack.pop() !== partner[bracket]) return false;
  }
  return stack.length === 0;
}
