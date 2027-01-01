function add(item) {
  item.addEventListener("click", () => console.log(item.textContent));
}
add(tea);
add(milk);

const bread = document.createElement("li");
bread.textContent = "Bread";
list.append(bread);
milk.click();
bread.click();
