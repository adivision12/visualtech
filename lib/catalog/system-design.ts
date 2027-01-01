import type { Subject } from "../catalog.ts";

export const systemDesign: Subject = {
  slug: "system-design",
  name: "System design",
  shortName: "System design",
  about: "See how requests and data move through apps that serve millions of people.",
  levels: [
    {
      slug: "basics",
      name: "Basics",
      about: "What happens between a click and a page, and how one server becomes many.",
      topics: [
        {
          name: "How the web works",
          about: "From a click to an answer.",
          lessons: [
            { slug: "client-and-server", title: "Client and server", summary: "Who asks, who decides, and who remembers." },
            { slug: "dns", title: "DNS", keywords: "domain name system", summary: "How a name becomes an address." },
            { slug: "http-and-apis", title: "HTTP and APIs", keywords: "rest", summary: "The shared language of apps and servers." },
            { slug: "latency-and-throughput", title: "Latency and throughput", summary: "How long one request takes, and how many you can serve." },
          ],
        },
        {
          name: "Handling more users",
          about: "From one server to many.",
          lessons: [
            { slug: "vertical-and-horizontal-scaling", title: "Vertical and horizontal scaling", keywords: "scale up scale out", summary: "A bigger machine, or more machines." },
            { slug: "load-balancer", title: "Load balancer", summary: "Share requests between servers." },
            { slug: "stateless-servers", title: "Stateless servers", summary: "Let any server answer any request." },
            { slug: "availability", title: "Availability and failover", keywords: "single point of failure redundancy", summary: "Stay online when a part breaks." },
          ],
        },
        {
          name: "Faster answers",
          about: "Do less work, and do it closer to the user.",
          lessons: [
            { slug: "caching", title: "Caching", keywords: "redis", summary: "Keep a copy close, so you ask less often." },
            { slug: "cdn", title: "Content delivery network", keywords: "cdn edge", summary: "Copies of your files in many cities." },
          ],
        },
        {
          name: "Storing data",
          about: "Where data lives, and how to find it quickly.",
          lessons: [
            { slug: "sql-and-nosql", title: "SQL and NoSQL", summary: "Tables or documents, and when to use each." },
            { slug: "database-index", title: "Database index", summary: "Find a row without reading them all." },
          ],
        },
      ],
    },
    {
      slug: "intermediate",
      name: "Intermediate",
      about: "Split data, connect services, and survive failures.",
      topics: [
        {
          name: "Scaling data",
          about: "When one database is not enough.",
          lessons: [
            { slug: "database-replication", title: "Database replication", keywords: "leader follower replica", summary: "Copies that share the reading." },
            { slug: "sharding", title: "Sharding", keywords: "partitioning", summary: "Split the data between machines." },
            { slug: "consistent-hashing", title: "Consistent hashing", summary: "Add a server without moving everything." },
            { slug: "cache-strategies", title: "Cache strategies", summary: "Keep the cache and the database in step." },
            { slug: "cap-theorem", title: "CAP theorem", keywords: "consistency partition", summary: "What to give up when the network breaks." },
          ],
        },
        {
          name: "Connecting services",
          about: "Ways for parts of a system to talk.",
          lessons: [
            { slug: "monolith-and-microservices", title: "Monolith and microservices", summary: "One program, or many small ones." },
            { slug: "api-gateway", title: "API gateway", summary: "One front door for many services." },
            { slug: "message-queue", title: "Message queue", keywords: "kafka rabbitmq asynchronous", summary: "Do slow work later." },
            { slug: "publish-and-subscribe", title: "Publish and subscribe", keywords: "pub/sub pubsub events", summary: "One event, many listeners." },
            { slug: "polling-and-websockets", title: "Polling and WebSockets", keywords: "real time sse", summary: "Get news to the user without a click." },
          ],
        },
        {
          name: "Staying healthy",
          about: "Protect the system from others and from itself.",
          lessons: [
            { slug: "rate-limiting", title: "Rate limiting", keywords: "token bucket throttling", summary: "Stop one user from taking everything." },
            { slug: "retries-and-idempotency", title: "Retries and idempotency", summary: "Try again without doing it twice." },
            { slug: "circuit-breaker", title: "Circuit breaker", summary: "Stop calling what is already broken." },
          ],
        },
      ],
    },
    {
      slug: "advanced",
      name: "Advanced",
      about: "Complete products from start to finish, then the hard parts of large systems.",
      topics: [
        {
          name: "Case studies",
          about: "Design a complete product, one problem at a time.",
          lessons: [
            { slug: "url-shortener", title: "URL shortener", keywords: "case study tinyurl bitly short link", summary: "From one server to a design that survives a viral link." },
            { slug: "notification-system", title: "Notification system", keywords: "case study push email sms", summary: "Reach people once, quickly, and only if they want it." },
            { slug: "chat-app", title: "Chat app", keywords: "case study whatsapp messenger websocket", summary: "Messages that arrive at once, even after a tunnel." },
            { slug: "news-feed", title: "News feed", keywords: "case study timeline instagram twitter fan-out", summary: "A feed that opens quickly for millions of people." },
          ],
        },
        {
          name: "Distributed systems",
          about: "How many machines act as one.",
          lessons: [
            { title: "Leader election", summary: "Agree on who is in charge." },
            { title: "Consensus: Raft and Paxos", summary: "Agree on a value, even when machines fail." },
            { title: "Quorum reads and writes", summary: "Ask enough copies to be sure." },
            { title: "Eventual consistency", summary: "Copies that agree after a while." },
            { title: "Distributed transactions and sagas", summary: "All or nothing, across services." },
            { title: "Logical clocks", summary: "Order events without trusting the time." },
            { title: "Gossip protocol", summary: "Spread news from machine to machine." },
            { title: "Distributed locks", summary: "Only one at a time, everywhere." },
            { title: "Bloom filter", summary: "Probably yes, or definitely no." },
            { title: "Running in many regions", summary: "Stay up when a whole region is down." },
          ],
        },
        {
          name: "Data at scale",
          about: "Move and process very large amounts of data.",
          lessons: [
            { title: "Event sourcing and CQRS", summary: "Store what happened, not just the result." },
            { title: "Stream processing", summary: "Work on data as it arrives." },
            { title: "Batch processing", summary: "Work on a huge pile at once." },
            { title: "Search index", summary: "Find words in billions of pages." },
            { title: "Logs, metrics and traces", summary: "See what your system is doing." },
          ],
        },
        {
          name: "More case studies",
          about: "Other products to design. Explanations come later.",
          lessons: [
            { title: "Video streaming", summary: "Smooth video on any connection." },
            { title: "Ride sharing", summary: "Match drivers and riders nearby." },
            { title: "File storage and sync", summary: "The same files on every device." },
            { title: "Web crawler", summary: "Visit the web without getting lost." },
            { title: "Payment system", summary: "Never lose money, never charge twice." },
            { title: "Ticket booking", summary: "One seat, thousands of buyers." },
            { title: "Search autocomplete", summary: "Suggestions while you type." },
            { title: "Shared document editing", keywords: "collaborative", summary: "Many people typing in one document." },
          ],
        },
      ],
    },
  ],
};
