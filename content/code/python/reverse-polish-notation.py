def evaluate(tokens):
    stack = []
    for token in tokens:
        if token not in ("+", "-", "*"):
            stack.append(int(token))  # @5
            continue
        right = stack.pop()
        left = stack.pop()
        if token == "+":  # @10
            stack.append(left + right)  # @10
        elif token == "-":  # @11
            stack.append(left - right)  # @11
        else:  # @12
            stack.append(left * right)  # @12
    return stack[0]  # @14
