// A small stand-in for Express, only for the tests: the lessons use the real `express` in their
// code, but this project does not install it. It follows the Express 5 documentation for the parts
// that the lessons show: order, next(), routers, params, query, bodies and error handlers.
import { createServer } from "node:http";

function matches(pattern, path, isPrefix) {
  const wanted = pattern.split("/").filter(Boolean);
  const real = path.split("/").filter(Boolean);
  if (real.length < wanted.length || (!isPrefix && real.length !== wanted.length)) return undefined;
  const params = {};
  for (const [i, part] of wanted.entries()) {
    if (part.startsWith(":")) params[part.slice(1)] = decodeURIComponent(real[i]);
    else if (part !== real[i]) return undefined;
  }
  return { params, rest: `/${real.slice(wanted.length).join("/")}` };
}

export function Router() {
  const layers = [];
  const router = (req, res, done) => {
    let i = 0;
    const path = req.path;
    const params = req.params;
    const next = (error) => {
      req.path = path;
      req.params = params;
      const layer = layers[i++];
      if (!layer) return done(error);
      const { method, pattern, isPrefix, handle } = layer;
      const found = matches(pattern, path, isPrefix);
      if (!found || (method && method !== req.method) || (handle.length === 4) !== !!error) return next(error);
      req.params = { ...params, ...found.params };
      if (isPrefix) req.path = found.rest;
      // Express 5 sends the error of an async function to the error handlers as well.
      const call = async () => (error ? handle(error, req, res, next) : handle(req, res, next));
      call().catch((problem) => next(problem ?? new Error("rejected")));
    };
    next();
  };
  const add = (method, isPrefix) => (first, ...rest) => {
    const [pattern, handlers] = typeof first === "string" ? [first, rest] : ["/", [first, ...rest]];
    for (const handle of handlers.flat()) layers.push({ method, pattern, isPrefix, handle });
    return router;
  };
  router.use = add(undefined, true);
  for (const method of ["get", "post", "put", "patch", "delete"]) router[method] = add(method.toUpperCase(), false);
  return router;
}

export default function express() {
  const app = Router();
  app.listen = (port, ready) => createServer((req, res) => start(app, req, res)).listen(port, ready);
  return app;
}

function start(app, req, res) {
  const url = new URL(req.url, "http://localhost");
  Object.assign(req, { path: url.pathname, query: Object.fromEntries(url.searchParams), params: {}, originalUrl: req.url, get: (name) => req.headers[name.toLowerCase()] });
  res.status = (code) => Object.assign(res, { statusCode: code });
  res.set = (name, value) => (res.setHeader(name, value), res);
  res.json = (value) => res.set("Content-Type", "application/json; charset=utf-8").end(JSON.stringify(value));
  res.send = (value) => (typeof value === "object" ? res.json(value) : res.end(String(value)));
  res.sendStatus = (code) => res.status(code).end(String(code));
  res.redirect = (to) => res.status(302).set("Location", to).end();
  app(req, res, (error) => {
    if (res.headersSent) return;
    if (error) res.status(error.status ?? error.statusCode ?? 500).end(`Error: ${error.message}`);
    else res.status(404).end(`Cannot ${req.method} ${url.pathname}`);
  });
}

express.Router = Router;
export const json = () => async (req, res, next) => {
  if (!req.headers["content-type"]?.includes("application/json")) return next();
  let text = "";
  for await (const chunk of req) text += chunk;
  try {
    req.body = JSON.parse(text || "{}");
  } catch (error) {
    return next(Object.assign(error, { status: 400 }));
  }
  next();
};
express.json = json;
