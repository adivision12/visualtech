list.addEventListener("click", (event) => {
  console.log(event.target.id);
  console.log(event.currentTarget.id);
});

milk.click();
