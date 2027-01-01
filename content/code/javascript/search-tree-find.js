function contains(root, target) {
  let node = root;
  while (node !== null) {
    if (target === node.value) return true;
    if (target < node.value) node = node.left;
    else node = node.right;
  }
  return false;
}
