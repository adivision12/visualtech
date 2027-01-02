import { savePhoto } from "./photos.js";

// For all tabs, until someone deletes it
localStorage.setItem("theme", "dark");
// Only for this tab
sessionStorage.setItem("draft", "Hi Ben");
// Small, and the server gets it too
document.cookie = "lang=en; Max-Age=31536000";

const cart = { cups: 2 };
localStorage.setItem("cart", cart);
console.log(localStorage.getItem("cart"));

localStorage.setItem("cart", JSON.stringify(cart));
const saved = localStorage.getItem("cart");
console.log(JSON.parse(saved).cups, "cups");

const bytes = new Uint8Array(900); // a very small photo
savePhoto({ name: "beach.jpg", bytes }).then(() =>
  console.log("photo saved"),
);
console.log("the page goes on");

await fetch("/orders");

// Wrong: every script of this page can read it
localStorage.setItem("token", "a91f");
