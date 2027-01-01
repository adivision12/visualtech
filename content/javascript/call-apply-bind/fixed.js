const user = {
  name: "Asha",
  hi() { return this.name; },
};
function run(work) {
  console.log(work());
}

run(user.hi.bind(user));
