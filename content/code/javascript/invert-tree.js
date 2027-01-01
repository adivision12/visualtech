function invert(node) {
  if (node === null) return null;
  const left = node.left;
  node.left = node.right;
  node.right = left;
  invert(node.left);
  invert(node.right);
  return node;
}
