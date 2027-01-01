def is_valid(text):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []
    for bracket in text:
        if bracket not in partner:  # @5
            stack.append(bracket)  # @5
        elif not stack or stack.pop() != partner[bracket]:  # @6
            return False  # @6
    return len(stack) == 0  # @8
