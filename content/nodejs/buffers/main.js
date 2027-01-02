const text = "café";
const bytes = Buffer.from(text);

console.log("letters:", text.length);
console.log("bytes:", bytes.length);
console.log("first byte:", bytes[0]);
console.log(bytes);
console.log(bytes.toString("base64"));

const one = bytes.subarray(0, 4);
const two = bytes.subarray(4);
console.log(one.toString() + two.toString());
console.log(Buffer.concat([one, two]).toString());

console.log("👋", Buffer.from("👋").length);
