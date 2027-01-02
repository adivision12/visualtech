import { spawnSync } from "node:child_process";

function start(extra) {
  const env = { ...process.env, ...extra };
  const words = ["pay.js", "Asha", "10"];
  const options = { env, stdio: "inherit" };
  const pay = spawnSync("node", words, options);
  console.log("exit code", pay.status);
}

start({});
start({ PAY_KEY: "k-77" });
