async function load() {
  throw new Error("no");
}
async function show() {
  try {
    await load();
    console.log("A");
  } catch (error) {
    console.log(error.message);
  }
}

show();
