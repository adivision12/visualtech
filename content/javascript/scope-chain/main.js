const city = "Pune";
function outer() {
  const name = "Asha";
  function inner() {
    const age = 24;
    console.log(age);
    console.log(name);
    console.log(city);
  }
  inner();
}

outer();
