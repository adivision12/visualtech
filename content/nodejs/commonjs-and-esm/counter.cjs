let count = 0;

function add() {
  count += 1;
}
function now() {
  return count;
}

module.exports = { count, add, now };
