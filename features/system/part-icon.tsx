const icons = {
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6",
  screen: "M3 5h18v12H3zM3 9h18M9 21h6M12 17v4",
  phone: "M7 2.5h10v19H7zM11 18.5h2",
  laptop: "M5.5 5h13v10.5h-13zM2.5 19h19",
  terminal: "M3 4.5h18v15H3zM7 9l3 3-3 3M12.5 15H17",
  branch: "M7 8.5v7M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM7 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17 10.5c0 4-5 4-8 6",
  database: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  split: "M3 12h6M9 12l7-7h5M9 12h12M9 12l7 7h5",
  bolt: "M13 2.5 5 13.5h6l-1 8 8-11h-6z",
  queue: "M3 7h4v10H3zM10 7h4v10h-4zM17 7h4v10h-4z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  mail: "M3 5.5h18v13H3zM3 6l9 7 9-7",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 21 21",
  chat: "M4 4.5h16v11.5h-9l-4.5 4v-4H4zM8 9h8M8 12h5",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21h4",
  gear: "M18.7 10.3L21.5 10.5L21.5 13.5L18.7 13.7L17.9 15.6L19.8 17.6L17.6 19.8L15.6 17.9L13.7 18.7L13.5 21.5L10.5 21.5L10.3 18.7L8.4 17.9L6.4 19.8L4.2 17.6L6.1 15.6L5.3 13.7L2.5 13.5L2.5 10.5L5.3 10.3L6.1 8.4L4.2 6.4L6.4 4.2L8.4 6.1L10.3 5.3L10.5 2.5L13.5 2.5L13.7 5.3L15.6 6.1L17.6 4.2L19.8 6.4L17.9 8.4ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  check: "M4 12.5l5 5L20 6.5",
  file: "M6 2.5h8l4.5 4.5v14.5H6zM14 2.5v4.5h4.5M9 12h6M9 16h6",
  chip: "M7 7h10v10H7zM10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5",
  disk: "M3 14.5h18v5H3zM3 14.5 6 5h12l3 9.5M17 17h.01",
  lock: "M5 11h14v9.5H5zM8 11V7.5a4 4 0 0 1 8 0V11",
  server: "M4 4h16v6.5H4zM4 13.5h16V20H4zM7.5 7.2h.01M7.5 16.7h.01M11 7.2h5M11 16.7h5",
};

// The first match wins. Anything else is a server.
const rules: [RegExp, keyof typeof icons][] = [
  [/\.(\w?[jt]sx?|json|html|css|txt|env|sql)$|^file|^chunk/i, "file"],
  [/thread|engine|v8|core|cpu/i, "chip"],
  [/^disk|^system$/i, "disk"],
  [/\bpage$|browser|web app/i, "screen"],
  [/^terminal$/i, "terminal"],
  [/^laptop$/i, "laptop"],
  [/^git$/i, "branch"],
  [/^build$/i, "gear"],
  [/hacker|attacker/i, "person"],
  [/session|login|guard/i, "lock"],
  [/phone|asha|ben$|push/i, "phone"],
  [/^sms/i, "chat"],
  [/notifier/i, "bell"],
  [/user|friend/i, "person"],
  [/balancer|router|gateway|topic/i, "split"],
  [/cache|ready|breaker|limiter/i, "bolt"],
  [/queue/i, "queue"],
  [/resolver|root|\.com|dns|cdn|neighbour/i, "globe"],
  [/database|table|documents|store|shard|leader|replica|index|keys|messages|settings|sent log|spare|main/i, "database"],
  [/email/i, "mail"],
  [/query|search/i, "search"],
  [/worker|libuv/i, "gear"],
  [/finished/i, "check"],
];

export function PartIcon({ label, isBusy }: { label: string; isBusy?: boolean }) {
  const name = rules.find(([pattern]) => pattern.test(label))?.[1] ?? "server";
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-6 shrink-0 fill-none stroke-current stroke-[1.9] sm:size-7 ${isBusy && name === "gear" ? "work" : ""}`} strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}
