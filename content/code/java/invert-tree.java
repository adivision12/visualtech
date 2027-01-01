// A TreeNode has a value, a left and a right node.
TreeNode invert(TreeNode node) {
  if (node == null) return null;  // @2
  TreeNode left = node.left;  // @3
  node.left = node.right;
  node.right = left;  // @5
  invert(node.left);
  invert(node.right);
  return node;
}
