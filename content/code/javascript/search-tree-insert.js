function insert(root, value) {
  const added = { value, left: null, right: null };
  let node = root;
  while (true) {
    const side = value < node.value ? "left" : "right";
    if (node[side] === null) {
      node[side] = added;
      return root;
    }
    node = node[side];
  }
}
