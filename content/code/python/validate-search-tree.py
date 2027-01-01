def is_search_tree(node, low=float("-inf"), high=float("inf")):
    if node is None:  # @2
        return True  # @2
    if node.value <= low or node.value >= high:  # @3
        return False  # @3
    return (
        is_search_tree(node.left, low, node.value)
        and is_search_tree(node.right, node.value, high)
    )
