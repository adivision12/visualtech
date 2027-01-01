// A TreeNode has a value, a left and a right node.
boolean isSearchTree(TreeNode root) {
  return isSearchTree(root, Long.MIN_VALUE, Long.MAX_VALUE);
}

boolean isSearchTree(TreeNode node, long low, long high) {
  if (node == null) return true;  // @2
  if (node.value <= low || node.value >= high) return false;  // @3
  return isSearchTree(node.left, low, node.value)
      && isSearchTree(node.right, node.value, high);
}
