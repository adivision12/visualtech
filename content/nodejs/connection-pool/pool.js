export class Pool {
  free = ["A", "B"]; // two open connections
  waiting = [];

  async take(name) {
    let connection = this.free.shift();
    if (!connection) {
      console.log(`${name} waits`);
      connection = await new Promise((resolve) =>
        this.waiting.push(resolve));
    }
    console.log(`${name} gets ${connection}`);
    return connection;
  }

  giveBack(connection) {
    const next = this.waiting.shift();
    if (next) next(connection);
    else this.free.push(connection);
  }

  async use(name, query) {
    const connection = await this.take(name);
    try {
      await query(connection);
    } finally {
      this.giveBack(connection);
    }
  }
}
