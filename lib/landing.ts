import type { Answered } from "@/components/questions-list";

// What the page of a subject says around its lessons.
export type Landing = {
  promise: string;
  start: { href: string; label: string };
  why: { title: string; text: string }[];
  aiTitle: string;
  ai: string;
  gives: { title: string; text: string }[];
  forYou: string[];
  notYet: string;
  questions: Answered[];
};

export const landings: Record<string, Landing> = {
  dsa: {
    promise: "Watch numbers swap, trees grow and searches close in. See why an algorithm works, and you do not have to learn it by heart.",
    start: { href: "/paths/dsa-from-zero", label: "Start from zero" },
    why: [
      { title: "Interviews ask for it", text: "Many companies still test new developers with coding problems. The same patterns come back again and again." },
      { title: "It makes slow code fast", text: "A search through a million items can take a million looks, or only twenty. The data structure decides." },
      { title: "You read code better", text: "Maps, queues and trees are inside every framework. When you know them, libraries stop being magic." },
    ],
    aiTitle: "AI can write the algorithm. Is it the right one?",
    ai: "An assistant gives you working code in seconds. You still have to see that it is too slow for your data, or that it misses an empty list. That is easier when you have watched how it runs.",
    gives: [
      { title: "An animation of every step", text: "Blocks move, pointers jump, and one sentence says why." },
      { title: "Code in four languages", text: "JavaScript, Python, Java and C++. Tests run all of them." },
      { title: "Your own input", text: "Enter your numbers and watch the algorithm work on them." },
      { title: "A question before the answer", text: "The lesson stops and asks what happens next." },
    ],
    forYou: ["You start with DSA, or you start again after college", "You have interviews soon and want the patterns", "You read solutions, and forget them a week later"],
    notYet: "You have never written a loop or a function. Learn the basics of one language first, then come back.",
    questions: [
      { question: "Where do I start?", answer: "With the path “DSA from zero”. It starts with a walk through a list, and each lesson prepares the next one." },
      { question: "Which language do I need?", answer: "One of JavaScript, Python, Java or C++. You can change the language in every lesson, and your choice is remembered." },
      { question: "Is this enough for an interview?", answer: "It helps you understand the patterns. You also have to practise writing solutions yourself, for example on a site with coding problems." },
    ],
  },
  javascript: {
    promise: "Look behind your code: what waits in which queue, what a function remembers, and which names share one object.",
    start: { href: "/paths/frontend-interview", label: "Prepare for interviews" },
    why: [
      { title: "It runs every website", text: "React, Next.js and Node.js are JavaScript. Most of their surprises are really surprises of the language." },
      { title: "“What does this print?”", text: "Closures, this and the event loop are favourite interview questions. Guessing does not help, a picture does." },
      { title: "You find bugs faster", text: "An old value, a changed object or a promise nobody waited for. You see the cause when you know the memory." },
    ],
    aiTitle: "AI writes the code. Who explains the bug?",
    ai: "Code from an assistant often looks right and runs in the wrong order. To fix it, or to ask a better question, you need a picture of what the engine really does.",
    gives: [
      { title: "Predict what it prints", text: "See a short program, make a guess, and then watch it run." },
      { title: "Four views of your code", text: "The engine with its queues, the memory with its arrows, a time line, and a page with events." },
      { title: "Real programs", text: "Our own interpreter runs each line. The pictures come from the run, not from a drawing." },
      { title: "Small changes, other results", text: "Change one line with a button, and see what is different." },
    ],
    forYou: ["You use React, and JavaScript still surprises you", "You have a frontend interview soon", "You come from Python or Java"],
    notYet: "You have never written JavaScript. Learn variables, loops and functions first, then come back.",
    questions: [
      { question: "Where do I start?", answer: "With “Values and references”. Most of the other lessons use the picture of memory it shows." },
      { question: "Should I learn this before React?", answer: "Yes, at least references and closures. Most surprises in React, such as an old value in an effect, are really these two." },
      { question: "Can I run my own code?", answer: "Not yet. Most lessons have several versions of the program that you can choose." },
    ],
  },
  "system-design": {
    promise: "Follow one request through load balancers, caches, queues and databases. Then break a part, and see what happens.",
    start: { href: "/paths/system-design-in-two-weeks", label: "Start the 2 week path" },
    why: [
      { title: "Apps grow", text: "One server is fine for a hundred people. See what has to change for a million, and in which order." },
      { title: "It is asked after the first years", text: "Design interviews decide about level and salary. There is no single right answer, only good reasons." },
      { title: "You talk better in your team", text: "Cache, queue, replica: when these words are pictures in your head, you can join the discussion." },
    ],
    aiTitle: "AI can draw the boxes. You choose the trade-off.",
    ai: "An assistant can list every part of a large system. Which one your product needs, what it costs and how it fails is a decision for people. These lessons show exactly those moments.",
    gives: [
      { title: "Messages that move", text: "See each request travel, wait, get lost and come back." },
      { title: "Failures too", text: "Servers stop, queues fill up and caches get old. The lesson shows what helps." },
      { title: "Every choice with its price", text: "What gets better, and what gets harder." },
      { title: "Complete designs", text: "A URL shortener, notifications, a chat and a news feed, built part by part." },
    ],
    forYou: ["You build features and want to see the whole system", "You prepare for a design interview", "You hear words like sharding, and nod"],
    notYet: "You have never built an app with a server. Build a small one first, then these pictures make more sense.",
    questions: [
      { question: "Where do I start?", answer: "With “Client and server”, even if you know it. All later pictures use the same parts." },
      { question: "Do I need to write code here?", answer: "No. These lessons are only pictures and short texts." },
      { question: "Are the numbers real?", answer: "They are round examples that make an idea clear. Real systems have to be measured." },
    ],
  },
  react: {
    promise: "Watch components render, see what state does, and find out why something renders again. Every program is real, and you can use it on the page.",
    start: { href: "/react/basics/jsx", label: "Start with JSX" },
    why: [
      { title: "Most frontend jobs ask for it", text: "React is in most job offers for frontend developers, and its questions come up in nearly every interview." },
      { title: "It surprises people", text: "An old value in an effect, an input that loses its text, a list that mixes up its rows. Each has one clear reason that you can see." },
      { title: "It is the base of Next.js", text: "Server components, streaming and actions are React. When you know how a render works, the rest is much easier." },
    ],
    aiTitle: "AI writes the component. Why does it render 40 times?",
    ai: "An assistant gives you a component that works on the first look. The extra renders, the missing cleanup and the wrong key only show later. You find them when you can see what React does between two clicks.",
    gives: [
      { title: "Three things at once", text: "The tree of components, the page in the browser, and the console. You see how one causes the other." },
      { title: "The real React", text: "Tests run every program with React 19 and compare each render and each screen with the lesson." },
      { title: "A program you can use", text: "Click and type in the same code that the lesson explains, and watch its console." },
      { title: "Interview questions", text: "Three in every lesson, with an answer in simple words." },
    ],
    forYou: ["You know JavaScript and want to learn React properly", "You use React, and effects still feel like luck", "You have a frontend interview soon"],
    notYet: "Functions, objects and arrays in JavaScript are still new to you. Take the JavaScript lessons first, a few of them are enough.",
    questions: [
      { question: "Which version is this?", answer: "React 19. All lessons use functions and hooks. Class components are not in here, because new code does not need them." },
      { question: "Do I need to install something?", answer: "No. The programs run on the page. When you want to build on your own, Next.js or Vite is a good start." },
      { question: "What should I learn after this?", answer: "Next.js, if you want to build whole websites. The path “Frontend developer” shows the complete order." },
    ],
  },
  nextjs: {
    promise: "Follow a page from your folder to the screen. See what runs on the server, what runs in the browser, and what was made long before anyone asked.",
    start: { href: "/nextjs/basics/file-routing", label: "Start with your first page" },
    why: [
      { title: "React alone is not a website", text: "You still need addresses, data, titles for search engines and a server. Next.js brings them together." },
      { title: "Two places for your code", text: "Some components run only on the server, others in the browser as well. Most errors in Next.js come from mixing them up." },
      { title: "Speed is a decision", text: "A page can be made in advance, or for each visitor, or a part of it each. You choose, so you should see the difference." },
    ],
    aiTitle: "AI builds the page. Who decides where it runs?",
    ai: "An assistant often writes “use client” on top of everything, and then it works. It also sends more code to every phone, and sometimes a secret. These lessons show what each choice costs.",
    gives: [
      { title: "Folders, server and browser", text: "See which file makes which page, and what really travels to the browser." },
      { title: "The newest version", text: "Written for Next.js 16 with its own documentation: proxy, use cache, and a static shell with fresh holes." },
      { title: "Checked in a real app", text: "We built an app for the lessons and looked at what the server sends." },
      { title: "Interview questions", text: "Three in every lesson, with an answer in simple words." },
    ],
    forYou: ["You know React and want to build real websites", "You wonder where your code runs", "You used the Pages Router and now meet the App Router"],
    notYet: "You do not know components, props and state yet. The basics of React take about two weeks.",
    questions: [
      { question: "Is this the App Router?", answer: "Yes, all lessons use the app folder. The older Pages Router still works, but new projects do not start with it." },
      { question: "Do the lessons depend on Vercel?", answer: "No. Everything works on your own server as well. Where a host makes a difference, the lesson says so." },
      { question: "Is this website made with Next.js?", answer: "Yes. Its code is public, so you can see most of these ideas in a real project." },
    ],
  },
  nodejs: {
    promise: "Start with what Node.js is, and end with a server that logs people in, talks to a database and stops cleanly. See what the one thread does all day.",
    start: { href: "/nodejs/basics/what-is-node", label: "Start from zero" },
    why: [
      { title: "You know the language already", text: "If you write JavaScript for the browser, you can write a backend. What is new is files, requests, and what happens when many come at once." },
      { title: "One thread serves everyone", text: "This is the idea that makes Node.js fast, and also the one that stops a whole server. You need to have seen it." },
      { title: "It opens the second half", text: "Login, databases and errors are in every product. With them you can build a feature from the button to the table." },
    ],
    aiTitle: "AI writes the endpoint. Would you put it online?",
    ai: "Code from an assistant often works for one user. Does it check the input? Does it wait for the database one row at a time? Does one error end the server? You have to ask these questions, and the lessons show you why.",
    gives: [
      { title: "From the very beginning", text: "Modules, packages, files and events come before the first server." },
      { title: "Programs that really run", text: "Tests run every program in Node.js 24 and compare the output with the lesson." },
      { title: "You see the waiting", text: "Queues, threads, pieces of a file and borrowed connections are pictures here, not words." },
      { title: "Interview questions", text: "Three in every lesson, with an answer in simple words." },
    ],
    forYou: ["You are a frontend developer and want to understand the backend", "You want your first job as a backend developer", "You use Express, and the event loop is still a mystery"],
    notYet: "Promises and async functions are new to you. Take the lessons about waiting in JavaScript first.",
    questions: [
      { question: "Do I need Express?", answer: "The first server works without it, so you see what Node.js does by itself. Then the lessons use Express, because most jobs do." },
      { question: "Which database do the lessons use?", answer: "SQLite, because it is a part of Node.js and needs no setup. The ideas are the same with PostgreSQL and MySQL." },
      { question: "Can I run the programs myself?", answer: "Yes. Copy the code into a file main.js and start it with “node main.js”. You need Node.js 24." },
    ],
  },
  typescript: {
    promise: "See what the compiler knows about every value, and how that changes with each line you write.",
    start: { href: "/typescript/basics/types-are-erased", label: "Start from the beginning" },
    why: [
      { title: "Teams expect it", text: "Most larger React and Node.js projects are written in TypeScript. In an interview you read and write types." },
      { title: "It answers while you type", text: "A wrong name, a missing field, a value that can be null. You see it in the editor, and not when a customer does." },
      { title: "The errors are the hard part", text: "A long red message is easier when you know how the compiler got there. That is what these lessons show." },
    ],
    aiTitle: "AI fixes the red line with “as any”. Then what?",
    ai: "An assistant can always make an error disappear. Often it only switches the check off. You need to see if a type is true, or if somebody only claims that it is.",
    gives: [
      { title: "What a value can be", text: "See the list of possible types get shorter with each check." },
      { title: "The real compiler", text: "Tests ask TypeScript itself. Each error and each type in a lesson is exactly what it says." },
      { title: "Errors on purpose", text: "You see the wrong version first, and the message you will meet at work." },
      { title: "Interview questions", text: "Three in every lesson, with an answer in simple words." },
    ],
    forYou: ["You write JavaScript and your team uses TypeScript", "You add “any” when nothing else helps", "Generics look like a secret language to you"],
    notYet: "You are still learning functions and objects in JavaScript. Types describe these, so learn them first.",
    questions: [
      { question: "Do I need to set something up?", answer: "No, the lessons run here. To try the code yourself, the official TypeScript Playground works in the browser." },
      { question: "Interface or type?", answer: "For an object, both work. The lesson “Types for objects” shows the few differences." },
      { question: "Is React in here?", answer: "Yes, the last lesson is about props, events and state. For React itself, take the React lessons." },
    ],
  },
  browser: {
    promise: "Follow an address until it is a picture on the screen. Then see what the browser keeps, what it blocks, and why.",
    start: { href: "/browser/basics/from-address-to-page", label: "Start with the address bar" },
    why: [
      { title: "All your code ends up here", text: "React, Next.js and CSS only work with what the browser can do. When a page is slow or jumps, the reason is here." },
      { title: "“What happens when you type an address?”", text: "This is one of the oldest interview questions, and one answer shows how much you understand." },
      { title: "It protects people", text: "CORS, cookies and XSS are not errors to click away. They decide if a stranger can use the account of your user." },
    ],
    aiTitle: "AI turns CORS off. What did it turn off?",
    ai: "Ask how to remove a CORS error, and you get one line that allows everybody. It works, and it may also open your data to other websites. You have to know what the browser was asking.",
    gives: [
      { title: "Requests that you can follow", text: "From the browser to the server and back, with every header that matters." },
      { title: "Work on a time line", text: "See what blocks the page, and what runs beside it." },
      { title: "Attacks, and what stops them", text: "See how XSS and CSRF work, and which line closes the door." },
      { title: "Interview questions", text: "Three in every lesson, with an answer in simple words." },
    ],
    forYou: ["You build websites and want to know what happens below", "A CORS error has cost you an evening", "You prepare for a frontend interview"],
    notYet: "You have never written HTML, CSS and a bit of JavaScript. Build one small page first.",
    questions: [
      { question: "Is this about Chrome only?", answer: "No. The ideas are the same in all browsers. Where they differ, the lesson says it." },
      { question: "Where are HTML and CSS?", answer: "Not here. MDN has very good free lessons for both, and we would not do it better." },
      { question: "Do I learn the developer tools?", answer: "A little. Many lessons say which panel shows you the same thing on your own page." },
    ],
  },
  sql: {
    promise: "See rows find their partner, fall into groups, and get left out. Every answer comes from a real database.",
    start: { href: "/sql/basics/select-and-where", label: "Start with SELECT" },
    why: [
      { title: "Nearly every app has tables", text: "Frameworks change every few years. SQL is 50 years old, and it is still what the database understands." },
      { title: "It is asked everywhere", text: "Backend, full stack and data interviews have a join, a group and a “second highest salary”." },
      { title: "Slow pages are often slow queries", text: "Ask the database for its plan, and you see if it reads one row or all of them." },
    ],
    aiTitle: "AI writes the query. Is the number right?",
    ai: "A wrong join gives no error. It gives a number that is too high, in a clean table, and somebody decides with it. You find it only when you know which rows went in.",
    gives: [
      { title: "You see the rows", text: "Not only the query and the result, but each row on its way." },
      { title: "A real database", text: "Tests run every query in SQLite and compare each answer with the lesson." },
      { title: "The plan", text: "See what an index changes, in the words of the database itself." },
      { title: "Interview questions", text: "Three in every lesson, with an answer in simple words." },
    ],
    forYou: ["You use an ORM and want to know what it does", "JOIN and GROUP BY still feel like guessing", "You have a backend or data interview soon"],
    notYet: "Nothing is missing. You can start here without any other language.",
    questions: [
      { question: "Which database is this?", answer: "SQLite. Nearly everything is the same in PostgreSQL and MySQL. Where it is not, the lesson says so." },
      { question: "I use an ORM. Do I need this?", answer: "Yes. The ORM writes SQL for you, and when it is slow or wrong, you have to read what it wrote." },
      { question: "Where can I practise?", answer: "Copy the setup and the query into any SQLite program or website. The tables are small on purpose." },
    ],
  },
};
