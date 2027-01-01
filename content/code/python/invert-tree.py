def invert(node):
    if node is None:  # @2
        return None  # @2
    left = node.left  # @3
    node.left = node.right
    node.right = left  # @5
    invert(node.left)
    invert(node.right)
    return node
