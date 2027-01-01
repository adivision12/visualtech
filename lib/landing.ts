import type { Answered } from "@/components/questions-list";

// What the page of a subject says around its lessons.
export type Landing = {
  promise: string;
  start: { path: string; label: string };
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
    start: { path: "dsa-from-zero", label: "Start from zero" },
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
    start: { path: "frontend-interview", label: "Prepare for interviews" },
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
      { question: "Is React in here?", answer: "Not yet. It is on our roadmap. The lessons on closures, references and the event loop prepare you for it." },
      { question: "Can I run my own code?", answer: "Not yet. Most lessons have several versions of the program that you can choose." },
    ],
  },
  "system-design": {
    promise: "Follow one request through load balancers, caches, queues and databases. Then break a part, and see what happens.",
    start: { path: "system-design-in-two-weeks", label: "Start the 2 week path" },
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
};
