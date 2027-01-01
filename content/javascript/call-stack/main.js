function greet(word) {
  const text = shout(word);
  console.log(text);
}
function shout(word) {
  return word + "!";
}

greet("Hi");
console.log("Done");
