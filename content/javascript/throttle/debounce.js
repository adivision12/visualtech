function debounce(run, ms) {
  let timer;
  return (n) => {
    clearTimeout(timer);
    timer = setTimeout(() => run(n), ms);
  };
}
const save = debounce((n) => console.log(n), 200);

setTimeout(() => save(1), 0);
setTimeout(() => save(2), 80);
setTimeout(() => save(3), 140);
setTimeout(() => save(4), 280);
setTimeout(() => save(5), 360);
