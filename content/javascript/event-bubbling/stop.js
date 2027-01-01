page.addEventListener("click", () => console.log("page"));
card.addEventListener("click", (event) => {
  console.log("card");
  event.stopPropagation();
});
button.addEventListener("click", () => console.log("button"));

button.click();
