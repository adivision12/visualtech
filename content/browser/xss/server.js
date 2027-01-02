import express from "express";

const app = express();

app.use((req, res, next) => {
  // Only script files from my own server may run
  res.set("Content-Security-Policy", "script-src 'self'");
  next();
});

app.use(express.static("public"));
app.listen(4000);
