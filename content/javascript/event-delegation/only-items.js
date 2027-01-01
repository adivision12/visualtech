list.addEventListener("click", (event) => {
  if (!event.target.matches("li")) return;
  console.log(event.target.textContent);
});

list.click();
milk.click();
