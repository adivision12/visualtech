const list = document.querySelector("ul");
const end = document.querySelector("#end");
let page = 2; // page 1 is in the HTML

async function loadMore() {
  observer.unobserve(end); // one page at a time
  const res = await fetch(`/reviews?page=${page}`);
  const reviews = await res.json();
  page = page + 1;
  for (const text of reviews) {
    const item = document.createElement("li");
    item.textContent = text;
    list.append(item);
  }
  if (reviews.length > 0) observer.observe(end);
}

const observer = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) loadMore();
  },
  { rootMargin: "300px" },
);
observer.observe(end);
