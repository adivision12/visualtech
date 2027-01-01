const marks = [3, 1, 2];
const same = marks;
const copy = [...marks];

marks.push(9);
console.log(same.length);
console.log(copy.length);
