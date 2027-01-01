// A TreeNode has a value, a left and a right node.
int height(TreeNode node) {
  if (node == null) return 0;
  int left = height(node.left);  // @3
  int right = height(node.right);
  return 1 + Math.max(left, right);  // @5
}
