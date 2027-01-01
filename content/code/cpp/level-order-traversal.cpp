// A TreeNode has a value, a left and a right node.
vector<vector<int>> levelOrder(TreeNode* root) {
  vector<vector<int>> levels;
  vector<TreeNode*> queue = {root};  // @3
  while (!queue.empty()) {
    vector<TreeNode*> nextLevel;
    vector<int> values;
    for (TreeNode* node : queue) {
      values.push_back(node->value);
      if (node->left) nextLevel.push_back(node->left);  // @7
      if (node->right) nextLevel.push_back(node->right);  // @8
    }
    levels.push_back(values);  // @10
    queue = nextLevel;
  }
  return levels;
}
