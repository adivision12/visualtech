function isSearchTree(node, low = -Infinity, high = Infinity) {
  if (node === null) return true;
  if (node.value <= low || node.value >= high) return false;
  return (
    isSearchTree(node.left, low, node.value) &&
    isSearchTree(node.right, node.value, high)
  );
}
