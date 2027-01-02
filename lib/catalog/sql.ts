import type { Subject } from "../catalog.ts";

export const sql: Subject = {
  slug: "sql",
  name: "SQL",
  shortName: "SQL",
  about: "Watch rows find each other, form groups, and get left out.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "Ask for the right rows, count them, and connect two tables.",
      topics: [
        {
          name: "One table",
          about: "Choose rows, and make groups of them.",
          lessons: [
            { slug: "select-and-where", title: "SELECT and WHERE", keywords: "select where order by limit filter", summary: "Each row is tested. Only the ones that pass are in the answer." },
            { slug: "null-in-sql", title: "NULL is not a value", keywords: "null is null three valued logic coalesce not in", summary: "Nothing is equal to NULL, not even another NULL." },
            { slug: "group-by", title: "GROUP BY", keywords: "group by count sum avg aggregate", summary: "Rows that belong together become one row." },
            { slug: "where-or-having", title: "WHERE or HAVING", keywords: "having where order of execution logical", summary: "One removes rows before the groups, the other removes groups." },
          ],
        },
        {
          name: "Two tables",
          about: "A number in one table points to a row in another.",
          lessons: [
            { slug: "table-keys", title: "Primary and foreign keys", keywords: "primary foreign key constraint unique reference integrity", summary: "The database refuses a row that points to nothing." },
            { slug: "inner-join", title: "INNER JOIN", keywords: "join on match inner", summary: "Put two rows together when their keys are equal." },
            { slug: "left-join", title: "LEFT JOIN", keywords: "left outer join null missing where on", summary: "Keep every row on the left, also without a partner." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "Questions from interviews, and why a query is slow.",
      topics: [
        {
          name: "Questions inside questions",
          about: "Use one answer to get the next one.",
          lessons: [
            { slug: "subqueries-and-with", title: "Subqueries and WITH", keywords: "subquery cte with exists in correlated", summary: "Give a small answer a name, and use it like a table." },
            { slug: "window-functions", title: "Window functions", keywords: "over partition by row_number rank running total lag", summary: "Look at the other rows, and still keep your own." },
            { slug: "top-per-group", title: "The best in each group", keywords: "top n per group second highest salary rank dense_rank", summary: "The second highest salary, and why ties matter." },
          ],
        },
        {
          name: "Make it fast",
          about: "Read less to answer the same.",
          lessons: [
            { slug: "query-plans", title: "Ask the database for its plan", keywords: "explain query plan index scan search", summary: "See if it reads the whole table, or jumps to the row." },
            { slug: "index-with-two-columns", title: "An index with two columns", keywords: "composite index leftmost prefix order covering", summary: "It works like a phone book: last name first." },
            { slug: "pagination", title: "Page by page", keywords: "offset limit cursor keyset pagination", summary: "OFFSET reads everything it skips. A cursor does not." },
          ],
        },
        {
          name: "Good tables",
          about: "Store each fact once.",
          lessons: [{ slug: "normalization", title: "Normalization", keywords: "normal form 1nf 2nf 3nf duplicate anomaly many to many", summary: "When a fact is stored twice, one of the two gets old." }],
        },
      ],
    },
  ],
};
