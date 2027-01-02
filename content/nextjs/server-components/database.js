// app/orders/[id]/database.js
import pg from "pg";

export const db = new pg.Pool({
  host: "db.internal",
  user: "shop",
  password: process.env.DB_PASSWORD,
});
