const order = new Promise((done) => {
  done(1);
  done(2);
});

order.then((x) => console.log(x));
