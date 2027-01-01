# A TreeNode has a value, a left and a right node.
def insert(root, value):
    added = TreeNode(value)
    node = root  # @3
    while True:
        goes_left = value < node.value
        child = node.left if goes_left else node.right
        if child is None:  # @6
            if goes_left:  # @7
                node.left = added  # @7
            else:  # @7
                node.right = added  # @7
            return root
        node = child  # @10
