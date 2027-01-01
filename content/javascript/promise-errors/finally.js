Promise.reject(new Error("no"))
  .finally(() => console.log("end"))
  .catch((error) => console.log(error.message));
