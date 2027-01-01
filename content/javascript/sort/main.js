const marks = [10, 9, 1];
marks.sort();
console.log(marks.join(" "));

marks.sort((a, b) => a - b);
console.log(marks.join(" "));
