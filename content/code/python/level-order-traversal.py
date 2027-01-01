def level_order(root):
    levels = []
    queue = [root]  # @3
    while queue:
        next_level = []
        for node in queue:
            if node.left:  # @7
                next_level.append(node.left)  # @7
            if node.right:  # @8
                next_level.append(node.right)  # @8
        levels.append([node.value for node in queue])  # @10
        queue = next_level
    return levels
