import type { Subject } from "../catalog.ts";

export const browser: Subject = {
  slug: "browser",
  name: "The browser",
  shortName: "Browser",
  about: "See how a page is drawn, what is stored, and who may read it.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "From an address to pixels on the screen, and what makes it slow.",
      topics: [
        {
          name: "How a page appears",
          about: "Every step between the address bar and the first picture.",
          lessons: [
            { slug: "from-address-to-page", title: "You type an address", keywords: "what happens when you type url dns tcp tls http request https", summary: "Find the server, connect, ask, and start to read." },
            { slug: "from-html-to-pixels", title: "From HTML to pixels", keywords: "critical rendering path dom cssom render tree layout paint", summary: "Two trees become one, then boxes, and then colours." },
            { slug: "script-loading", title: "async and defer", keywords: "script async defer module blocking parser", summary: "A script can stop the page, or load beside it." },
            { slug: "layout-and-paint", title: "Cheap and expensive changes", keywords: "reflow repaint composite transform layout thrashing animation 60fps", summary: "A new width moves everything. A transform only moves a layer." },
          ],
        },
        {
          name: "How fast it feels",
          about: "What people notice, and how you measure it.",
          lessons: [
            { slug: "web-vitals", title: "Core Web Vitals", keywords: "lcp cls inp performance lighthouse", summary: "Three numbers for three feelings: slow, jumpy and stuck." },
            { slug: "lazy-loading", title: "Load it later", keywords: "lazy loading intersection observer infinite scroll images", summary: "Wait with the picture until the person is close to it." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "What the browser keeps, what it protects, and work in the background.",
      topics: [
        {
          name: "Keep and reuse",
          about: "The fastest request is the one that you do not send.",
          lessons: [
            { slug: "browser-cache", title: "The browser cache", keywords: "cache-control etag 304 max-age immutable stale http cache caching", summary: "Use the old answer, or ask if it is still right." },
            { slug: "browser-storage", title: "Where to store data", keywords: "localstorage sessionstorage cookie indexeddb compare local storage session storage", summary: "Four places, with different sizes and different lives." },
            { slug: "cookie-rules", title: "Cookies and their rules", keywords: "cookie httponly secure samesite domain third party", summary: "The server sets it, and the browser sends it back by itself." },
          ],
        },
        {
          name: "Who may do what",
          about: "The browser protects people from other websites.",
          lessons: [
            { slug: "cors", title: "CORS", keywords: "cors same origin policy preflight options access-control-allow-origin", summary: "The browser asks the other server if your page may read the answer." },
            { slug: "xss", title: "XSS", keywords: "cross site scripting innerhtml escape csp sanitize", summary: "A comment becomes code when you put it into the page as HTML." },
            { slug: "csrf", title: "CSRF", keywords: "cross site request forgery token samesite cookie", summary: "Another website sends a request with your cookie." },
          ],
        },
        {
          name: "In the background",
          about: "Keep the page free for the person.",
          lessons: [
            { slug: "web-workers", title: "Web workers", keywords: "worker thread postmessage heavy main thread", summary: "Heavy work goes to another thread, and the page stays alive." },
            { slug: "service-workers", title: "Service workers", keywords: "offline pwa cache fetch event proxy", summary: "A script between your page and the network, also without internet." },
          ],
        },
      ],
    },
  ],
};
