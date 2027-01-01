def height(node):
    if node is None:
        return 0
    left = height(node.left)  # @3
    right = height(node.right)
    return 1 + max(left, right)  # @5
