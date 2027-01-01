def traverse(root):
    preorder = []
    inorder = []
    postorder = []

    def visit(node):
        if node is None:
            return
        preorder.append(node.value)  # @7
        visit(node.left)
        inorder.append(node.value)  # @9
        visit(node.right)
        postorder.append(node.value)  # @11

    visit(root)
    return preorder, inorder, postorder
