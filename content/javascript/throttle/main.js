function throttle(run, ms) {
  let isWaiting = false;
  return (n) => {
    if (isWaiting) return;
    run(n);
    isWaiting = true;
    setTimeout(() => { isWaiting = false; }, ms);
  };
}
const save = throttle((n) => console.log(n), 200);

setTimeout(() => save(1), 0);
setTimeout(() => save(2), 80);
setTimeout(() => save(3), 140);
setTimeout(() => save(4), 280);
setTimeout(() => save(5), 360);
