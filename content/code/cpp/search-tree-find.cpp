// A TreeNode has a value, a left and a right node.
bool contains(TreeNode* root, int target) {
  TreeNode* node = root;  // @2
  while (node != nullptr) {
    if (target == node->value) return true;  // @4
    if (target < node->value) node = node->left;  // @5
    else node = node->right;  // @6
  }
  return false;  // @8
}
