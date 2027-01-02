// A page of shop.com
document.cookie = "theme=dark; Max-Age=31536000";

console.log("page reads", document.cookie);

await fetch("/cart");
