function debounce(run, ms) {
  let timer;
  return (text) => {
    clearTimeout(timer);
    timer = setTimeout(() => run(text), ms);
  };
}
const search = debounce((text) => console.log(text), 200);

setTimeout(() => search("r"), 0);
setTimeout(() => search("re"), 100);
setTimeout(() => search("red"), 150);
