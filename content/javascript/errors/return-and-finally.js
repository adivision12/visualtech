function get() {
  try {
    return "A";
  } finally {
    console.log("B");
  }
}

console.log(get());
