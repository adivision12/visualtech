const box = document.querySelector("#box");
const cards = document.querySelectorAll(".card");
box.style.willChange = "transform"; // its own layer

box.style.width = "200px";
box.style.background = "gold";
box.style.transform = "translateX(40px)";

function slow() {
  for (const card of cards) {
    const width = box.offsetWidth; // read
    card.style.width = `${width}px`; // write
  }
}

function fast() {
  const width = box.offsetWidth; // read once
  for (const card of cards) {
    card.style.width = `${width}px`; // write
  }
}
