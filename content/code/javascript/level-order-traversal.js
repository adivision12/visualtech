function levelOrder(root) {
  const levels = [];
  let queue = [root];
  while (queue.length > 0) {
    const nextLevel = [];
    for (const node of queue) {
      if (node.left) nextLevel.push(node.left);
      if (node.right) nextLevel.push(node.right);
    }
    levels.push(queue.map((node) => node.value));
    queue = nextLevel;
  }
  return levels;
}
