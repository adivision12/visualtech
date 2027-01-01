// A TreeNode has a value, a left and a right node.
bool isSearchTree(TreeNode* node, long long low = LLONG_MIN, long long high = LLONG_MAX) {
  if (node == nullptr) return true;  // @2
  if (node->value <= low || node->value >= high) return false;  // @3
  return isSearchTree(node->left, low, node->value) &&
         isSearchTree(node->right, node->value, high);
}
