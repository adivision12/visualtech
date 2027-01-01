function traverse(root) {
  const preorder = [];
  const inorder = [];
  const postorder = [];
  function visit(node) {
    if (node === null) return;
    preorder.push(node.value);
    visit(node.left);
    inorder.push(node.value);
    visit(node.right);
    postorder.push(node.value);
  }
  visit(root);
  return { preorder, inorder, postorder };
}
