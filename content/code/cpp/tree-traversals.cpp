// A TreeNode has a value, a left and a right node.
void visit(TreeNode* node, vector<int>& preorder, vector<int>& inorder, vector<int>& postorder) {
  if (node == nullptr) return;
  preorder.push_back(node->value);  // @7
  visit(node->left, preorder, inorder, postorder);
  inorder.push_back(node->value);  // @9
  visit(node->right, preorder, inorder, postorder);
  postorder.push_back(node->value);  // @11
}

vector<vector<int>> traverse(TreeNode* root) {
  vector<int> preorder;
  vector<int> inorder;
  vector<int> postorder;
  visit(root, preorder, inorder, postorder);
  return {preorder, inorder, postorder};
}
