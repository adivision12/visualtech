class HashTable {
  buckets = Array.from({ length: 5 }, () => []);

  hash(key) {
    let sum = 0;
    for (const letter of key) sum += letter.charCodeAt(0);
    return sum % 5;
  }

  add(key) {
    const bucket = this.buckets[this.hash(key)];
    if (!bucket.includes(key)) bucket.push(key);
  }

  has(key) {
    return this.buckets[this.hash(key)].includes(key);
  }
}
