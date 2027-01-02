// Stands in for a database that has a problem.
export async function findOrder(id) {
  if (Number(id) > 100) {
    const error = new Error(`No order ${id}`);
    error.status = 404;
    throw error;
  }
  throw new Error("db user root is locked");
}
