import type { Subject } from "../catalog.ts";

export const nodejs: Subject = {
  slug: "nodejs",
  name: "Node.js",
  shortName: "Node.js",
  about: "Build a backend with JavaScript, and see how one thread serves many people.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "Run JavaScript without a browser: modules, packages, files and events.",
      topics: [
        {
          name: "JavaScript outside the browser",
          about: "What Node.js is, and how a program is made of files.",
          lessons: [
            { slug: "what-is-node", title: "What Node.js is", keywords: "v8 libuv runtime browser difference", summary: "Your code, a fast engine, and a helper for everything that takes time." },
            { slug: "process-and-environment", title: "The process", keywords: "argv env exit code process environment variables", summary: "What a program gets when it starts, and what it says when it ends." },
            { slug: "node-modules", title: "Modules", keywords: "import export require esm module cache", summary: "A file runs once, and everyone who imports it gets the same values." },
            { slug: "commonjs-and-esm", title: "require and import", keywords: "commonjs esm cjs mjs interop circular", summary: "Two ways to load a file. One copies a value, and one stays connected." },
            { slug: "npm-packages", title: "npm and package.json", keywords: "semver lock file dependencies node_modules version", summary: "What ^1.2.3 means, and why there is a lock file." },
          ],
        },
        {
          name: "Files and events",
          about: "Read and write, and be told when something happens.",
          lessons: [
            { slug: "read-files", title: "Read a file", keywords: "fs readFile sync async non-blocking promise", summary: "Wait for the disk, or do something else meanwhile." },
            { slug: "file-paths", title: "Paths and folders", keywords: "path join cwd dirname import.meta", summary: "Where a file is depends on where you start the program." },
            { slug: "buffers", title: "Buffers", keywords: "bytes encoding utf8 hex base64 binary", summary: "Everything on a disk or a network is bytes. Text is only one way to read them." },
            { slug: "event-emitter", title: "EventEmitter", keywords: "on emit once listener observer error event", summary: "One part says what happened, and others listen." },
            { slug: "async-errors", title: "Errors that nobody catches", keywords: "uncaughtException unhandledRejection try catch await crash", summary: "One forgotten await can end the whole server." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "How one thread does so much, and how to build an API on it.",
      topics: [
        {
          name: "One thread, many requests",
          about: "The idea that makes Node.js different.",
          lessons: [
            { slug: "node-event-loop", title: "The event loop in Node", keywords: "phases timers poll check setImmediate nextTick microtask", summary: "Timers, files and setImmediate each have their turn." },
            { slug: "blocking-the-loop", title: "Do not block the loop", keywords: "cpu heavy slow request json sync", summary: "One slow function makes everyone wait." },
            { slug: "thread-pool", title: "The thread pool", keywords: "libuv uv_threadpool_size crypto fs worker four", summary: "Four helpers do the work that the system cannot do in the background." },
          ],
        },
        {
          name: "Build an API",
          about: "From a bare server to a clean Express app.",
          lessons: [
            { slug: "first-server", title: "Your first server", keywords: "http createServer request response port listen", summary: "One function gets every request and sends an answer." },
            { slug: "request-body", title: "Read what someone sends", keywords: "body parser json chunks post data event", summary: "The body comes in pieces. Collect them first, then read." },
            { slug: "express-middleware", title: "Express and middleware", keywords: "next app.use pipeline logger", summary: "A request walks through your functions, one after the other." },
            { slug: "rest-api", title: "A REST API", keywords: "crud get post put patch delete status code resource status codes", summary: "The same address, and the method says what to do." },
            { slug: "input-validation", title: "Check what comes in", keywords: "validation zod schema 400 trust", summary: "Never trust a request. Check it at the door." },
            { slug: "express-errors", title: "One place for errors", keywords: "error handler middleware async next(err) 500", summary: "Every route can fail. Only one function answers for it." },
          ],
        },
        {
          name: "Streams",
          about: "Work with data that is bigger than your memory.",
          lessons: [
            { slug: "streams", title: "Streams", keywords: "readable writable transform chunk memory", summary: "Carry a big file in small pieces." },
            { slug: "backpressure", title: "Backpressure and pipeline", keywords: "highWaterMark drain pipe pipeline slow consumer", summary: "When the reader is faster than the writer, someone has to wait." },
          ],
        },
      ],
    },
    {
      slug: "advanced",
      name: "Advanced",
      about: "Log people in, talk to a database, and run it for real.",
      topics: [
        {
          name: "Who is there?",
          about: "Passwords, sessions and tokens.",
          lessons: [
            { slug: "password-hashing", title: "Store a password", keywords: "bcrypt scrypt salt hash rainbow table", summary: "Keep only a hash, and nobody can read the password. Not even you." },
            { slug: "sessions-and-cookies", title: "Sessions and cookies", keywords: "session id httponly samesite login state", summary: "The server remembers who you are, and your browser keeps the ticket." },
            { slug: "jwt", title: "JSON Web Tokens", keywords: "jwt token signature stateless refresh bearer", summary: "Anyone can read a token. Only the server can make one." },
          ],
        },
        {
          name: "Work with a database",
          about: "The part where most slow APIs are slow.",
          lessons: [
            { slug: "sql-injection", title: "SQL injection", keywords: "prepared statement parameter security query", summary: "A text from a form can become a command." },
            { slug: "n-plus-one", title: "The N+1 problem", keywords: "join query orm slow include", summary: "One query for the list, and then one more for each row." },
            { slug: "transactions-in-node", title: "Transactions", keywords: "begin commit rollback atomic transfer money acid atomic consistent isolation durable", summary: "Both changes happen, or none of them." },
            { slug: "connection-pool", title: "Connection pool", keywords: "database connections max waiting leak release", summary: "Borrow a connection, use it, and give it back." },
          ],
        },
        {
          name: "Run it for real",
          about: "More cores, clean stops, and tests.",
          lessons: [
            { slug: "worker-threads", title: "Worker threads", keywords: "cpu parallel thread postmessage isolate", summary: "Give heavy work to another thread, so the loop stays free." },
            { slug: "cluster", title: "Use every core", keywords: "cluster pm2 process fork scale", summary: "One copy of your server for each core of the machine." },
            { slug: "graceful-shutdown", title: "A clean stop", keywords: "sigterm signal close deploy zero downtime graceful shutdown", summary: "Finish what you started, take nothing new, and then leave." },
            { slug: "testing-with-node", title: "Tests in Node.js", keywords: "node test runner assert mock unit test testing", summary: "Small programs that tell you when something breaks." },
          ],
        },
      ],
    },
  ],
};
