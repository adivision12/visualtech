class LruCache {
  items = new Map();

  constructor(capacity) {
    this.capacity = capacity;
  }

  use(key) {
    const hit = this.items.has(key);
    if (hit) this.items.delete(key);
    else if (this.items.size === this.capacity) {
      const oldest = this.items.keys().next().value;
      this.items.delete(oldest);
    }
    this.items.set(key, true);
    return hit;
  }
}
