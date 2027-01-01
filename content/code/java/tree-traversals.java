// A TreeNode has a value, a left and a right node.
List<List<Integer>> traverse(TreeNode root) {
  List<Integer> preorder = new ArrayList<>();
  List<Integer> inorder = new ArrayList<>();
  List<Integer> postorder = new ArrayList<>();
  visit(root, preorder, inorder, postorder);
  return List.of(preorder, inorder, postorder);
}

void visit(
    TreeNode node, List<Integer> preorder, List<Integer> inorder, List<Integer> postorder) {
  if (node == null) return;
  preorder.add(node.value);  // @7
  visit(node.left, preorder, inorder, postorder);
  inorder.add(node.value);  // @9
  visit(node.right, preorder, inorder, postorder);
  postorder.add(node.value);  // @11
}
