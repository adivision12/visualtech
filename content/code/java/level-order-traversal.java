// A TreeNode has a value, a left and a right node.
List<List<Integer>> levelOrder(TreeNode root) {
  List<List<Integer>> levels = new ArrayList<>();
  List<TreeNode> queue = List.of(root);  // @3
  while (!queue.isEmpty()) {
    List<TreeNode> nextLevel = new ArrayList<>();
    List<Integer> values = new ArrayList<>();
    for (TreeNode node : queue) {
      values.add(node.value);
      if (node.left != null) nextLevel.add(node.left);  // @7
      if (node.right != null) nextLevel.add(node.right);  // @8
    }
    levels.add(values);  // @10
    queue = nextLevel;
  }
  return levels;
}
