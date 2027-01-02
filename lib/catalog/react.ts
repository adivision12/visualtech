import type { Subject } from "../catalog.ts";

export const react: Subject = {
  slug: "react",
  name: "React",
  shortName: "React",
  about: "See which component renders, why it does, and what changes on the page.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "Components, state and events: the parts of every React app.",
      topics: [
        {
          name: "Describe the screen",
          about: "A component says what should be there. React puts it there.",
          lessons: [
            { slug: "jsx", title: "JSX", keywords: "createElement element virtual dom syntax", summary: "Tags in JavaScript are function calls that return plain objects." },
            { slug: "props", title: "Props", keywords: "properties children pass data one way", summary: "A parent hands values down, and the child can only read them." },
            { slug: "conditional-rendering", title: "Show it or not", keywords: "conditional && ternary zero bug", summary: "Use plain JavaScript to decide what is on the screen." },
            { slug: "lists-and-keys", title: "Lists and keys", keywords: "key index map list bug", summary: "A key tells React which item is which when the order changes." },
          ],
        },
        {
          name: "Make it react",
          about: "Something happens, the state changes, and the page follows.",
          lessons: [
            { slug: "use-state", title: "State with useState", keywords: "usestate hook counter setter", summary: "A component keeps a value between two renders." },
            { slug: "event-handlers", title: "Event handlers", keywords: "onClick function call pass", summary: "Hand over the function. Do not call it yourself." },
            { slug: "state-snapshot", title: "State is a snapshot", keywords: "stale setCount three times alert", summary: "The value in one render never changes, even after you set it." },
            { slug: "batching", title: "Updates in one go", keywords: "batch queue updater function prev", summary: "React collects all changes of one event, and then renders once." },
            { slug: "controlled-inputs", title: "Forms and inputs", keywords: "controlled uncontrolled form onChange value", summary: "The field shows the state, and typing changes the state." },
            { slug: "immutable-state", title: "Objects and arrays in state", keywords: "immutability mutate spread map filter", summary: "Give React a new object. It does not look inside the old one." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "What React does behind your code, and how to work with the world outside.",
      topics: [
        {
          name: "How React works",
          about: "From a change of state to a change on the page.",
          lessons: [
            { slug: "render-and-commit", title: "Render and commit", keywords: "phases virtual dom paint fiber", summary: "First React calls your functions, then it touches the page." },
            { slug: "re-renders", title: "Why a component renders again", keywords: "rerender parent child props", summary: "When a parent renders, its children render too." },
            { slug: "reconciliation", title: "How React compares", keywords: "diffing virtual dom reconciliation key type reset state", summary: "The same type in the same place keeps its state. Another type starts again." },
            { slug: "lifting-state", title: "Share state between two", keywords: "lift state up sibling single source of truth", summary: "Move the state to the parent that both have." },
          ],
        },
        {
          name: "Effects and refs",
          about: "Work with timers, servers and elements of the page.",
          lessons: [
            { slug: "use-effect", title: "useEffect", keywords: "dependency array lifecycle mount side effect", summary: "Code that runs after the page has changed, and when it runs again." },
            { slug: "effect-cleanup", title: "Clean up an effect", keywords: "unsubscribe interval memory leak unmount return strict mode runs twice", summary: "Stop the old timer before a new one starts." },
            { slug: "stale-closures", title: "Old values in an effect", keywords: "stale closure interval dependency functional update", summary: "A timer remembers the render it was made in." },
            { slug: "fetch-in-an-effect", title: "Load data and the race", keywords: "race condition fetch abortcontroller loading error", summary: "A slow old answer can arrive after the new one." },
            { slug: "use-ref", title: "useRef", keywords: "ref dom focus mutable instance", summary: "A box that keeps its value and never starts a render." },
            { slug: "use-layout-effect", title: "useLayoutEffect", keywords: "flicker measure paint tooltip", summary: "Measure and correct before the person sees it." },
          ],
        },
      ],
    },
    {
      slug: "advanced",
      name: "Advanced",
      about: "Organise bigger apps, make them fast, and use what is new in React 19.",
      topics: [
        {
          name: "Organise your state",
          about: "When one useState is not enough.",
          lessons: [
            { slug: "custom-hooks", title: "Custom hooks", keywords: "reuse logic usetoggle usedebounce rules of hooks", summary: "Move the logic out, and every component gets its own copy of the state." },
            { slug: "rules-of-hooks", title: "Why hooks have rules", keywords: "conditional hook order linked list", summary: "React knows a hook only by its place in the order." },
            { slug: "use-reducer", title: "useReducer", keywords: "dispatch action reducer redux state machine state management", summary: "Say what happened. One function decides the next state." },
            { slug: "use-context", title: "Context", keywords: "provider prop drilling theme global state useContext createContext state management", summary: "Give a value to everything below, without passing it on by hand." },
          ],
        },
        {
          name: "Make it fast",
          about: "Do less work, or do it later.",
          lessons: [
            { slug: "react-memo", title: "memo, useMemo and useCallback", keywords: "memoization performance reference equality compiler React.memo React Compiler", summary: "Skip a render when nothing has changed, and see what breaks it." },
            { slug: "lazy-and-suspense", title: "Lazy parts and Suspense", keywords: "code splitting lazy dynamic import fallback bundle", summary: "Load a part of the app only when someone needs it." },
            { slug: "transitions", title: "Transitions", keywords: "useTransition useDeferredValue concurrent rendering urgent", summary: "Typing comes first. The big list can wait." },
          ],
        },
        {
          name: "Modern React",
          about: "Errors, forms and answers that come before the server.",
          lessons: [
            { slug: "error-boundaries", title: "Error boundaries", keywords: "componentDidCatch fallback crash error boundary", summary: "One broken part should not take the whole page with it." },
            { slug: "form-actions", title: "Actions and useActionState", keywords: "react 19 form action pending useformstatus", summary: "Give a form a function, and React tells you when it is done." },
            { slug: "optimistic-updates", title: "Optimistic updates", keywords: "useOptimistic like rollback react 19", summary: "Show the result at once, and take it back if the server says no." },
          ],
        },
      ],
    },
  ],
};
