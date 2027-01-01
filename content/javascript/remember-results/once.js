function once(run) {
  let isDone = false;
  return () => {
    if (isDone) return;
    isDone = true;
    run();
  };
}

const hello = once(() => console.log("hi"));
hello();
hello();
