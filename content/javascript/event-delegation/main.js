list.addEventListener("click", (event) => {
  console.log(event.target.textContent);
});
milk.click();

const bread = document.createElement("li");
bread.textContent = "Bread";
list.append(bread);
bread.click();
