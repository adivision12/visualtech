def contains(root, target):
    node = root  # @2
    while node is not None:
        if target == node.value:  # @4
            return True  # @4
        if target < node.value:  # @5
            node = node.left  # @5
        else:  # @6
            node = node.right  # @6
    return False  # @8
