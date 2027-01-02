const list = document.querySelector("#comments");

// Wrong: the text is read as HTML
export function showAsHtml(comment) {
  const p = document.createElement("p");
  p.innerHTML = comment;
  list.append(p);
}

// Right: the text stays a text
export function showAsText(comment) {
  const p = document.createElement("p");
  p.textContent = comment;
  list.append(p);
}

const answer = await fetch("/comments");
for (const comment of await answer.json()) {
  showAsHtml(comment);
}
