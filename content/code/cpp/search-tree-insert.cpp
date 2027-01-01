// A TreeNode has a value, a left and a right node.
TreeNode* insert(TreeNode* root, int value) {
  TreeNode* added = new TreeNode(value);
  TreeNode* node = root;  // @3
  while (true) {
    bool goesLeft = value < node->value;
    TreeNode* child = goesLeft ? node->left : node->right;
    if (child == nullptr) {  // @6
      if (goesLeft) node->left = added;  // @7
      else node->right = added;  // @7
      return root;
    }
    node = child;  // @10
  }
}
