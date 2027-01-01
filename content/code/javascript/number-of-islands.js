function countIslands(grid) {
  let islands = 0;
  function sink(row, column) {
    if (grid[row]?.[column] !== "1") return;
    grid[row][column] = "0";
    sink(row + 1, column);
    sink(row - 1, column);
    sink(row, column + 1);
    sink(row, column - 1);
  }
  for (let row = 0; row < grid.length; row++) {
    for (let column = 0; column < grid[row].length; column++) {
      if (grid[row][column] !== "1") continue;
      islands++;
      sink(row, column);
    }
  }
  return islands;
}
