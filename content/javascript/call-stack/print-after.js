function down(n) {
  if (n === 0) return;
  down(n - 1);
  console.log(n);
}

down(3);
