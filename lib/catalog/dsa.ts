import type { Subject } from "../catalog.ts";

export const dsa: Subject = {
  slug: "dsa",
  name: "Data structures and algorithms",
  shortName: "DSA",
  about: "Watch code run step by step, from your first search to interview patterns.",
  levels: [
    {
      slug: "fundamentals",
      name: "Fundamentals",
      about: "Start here. Search, sort, and get to know the basic building blocks.",
      topics: [
        {
          name: "Searching",
          about: "Find a value without wasting steps.",
          lessons: [
            { slug: "linear-search", title: "Linear search", summary: "Look at every value until you find it." },
            { slug: "binary-search", title: "Binary search", summary: "Check the middle, drop half, repeat." },
            { slug: "lower-bound", title: "Lower bound", keywords: "first last occurrence insert position", summary: "Find the first place where a value fits." },
            { slug: "jump-search", title: "Jump search", summary: "Skip ahead in blocks, then look closely." },
          ],
        },
        {
          name: "Sorting",
          about: "Nine ways to put numbers in order. The first three are the easiest.",
          lessons: [
            { slug: "bubble-sort", title: "Bubble sort", summary: "Swap neighbours until the big numbers reach the end." },
            { slug: "selection-sort", title: "Selection sort", summary: "Find the smallest number left and put it first." },
            { slug: "insertion-sort", title: "Insertion sort", summary: "Slide each number into place, like playing cards." },
            { slug: "merge-sort", title: "Merge sort", summary: "Split into halves, then join them in order." },
            { slug: "quick-sort", title: "Quick sort", summary: "Put smaller numbers before a pivot, then repeat on each side." },
            { slug: "heap-sort", title: "Heap sort", keywords: "priority queue", summary: "Build a tree with the biggest on top, and keep taking it." },
            { slug: "counting-sort", title: "Counting sort", summary: "Count each number instead of comparing them." },
            { slug: "radix-sort", title: "Radix sort", summary: "Sort by one digit at a time." },
            { slug: "shell-sort", title: "Shell sort", summary: "Insertion sort that starts with big steps." },
          ],
        },
        {
          name: "Data structures",
          about: "Ways to store values, and what each one makes easy.",
          lessons: [
            { slug: "stack", title: "Stack", summary: "The last one in is the first one out." },
            { slug: "queue", title: "Queue", summary: "The first one in is the first one out." },
            { slug: "linked-list", title: "Linked list", keywords: "singly", summary: "Each number points to the next one." },
            { slug: "hash-table", title: "Hash table", keywords: "hashmap hash map dictionary set", summary: "Turn a key into a place, and go straight there." },
          ],
        },
        {
          name: "Arrays",
          about: "Small tasks that teach you to move through an array.",
          lessons: [
            { slug: "find-maximum", title: "Find the maximum", summary: "Remember the biggest number so far." },
            { slug: "reverse-array", title: "Reverse an array", summary: "Swap from both ends towards the middle." },
            { slug: "rotate-array", title: "Rotate an array", summary: "Three reversals move everything along." },
            { slug: "remove-duplicates", title: "Remove duplicates", summary: "Keep one of each in a sorted array." },
            { slug: "move-zeroes", title: "Move zeroes to the end", summary: "Pack the other numbers at the front." },
          ],
        },
        {
          name: "Strings",
          about: "A string is an array of letters.",
          lessons: [
            { slug: "palindrome", title: "Palindrome check", summary: "Does it read the same from both sides?" },
            { slug: "anagram", title: "Anagram check", summary: "Do two words use the same letters?" },
            { slug: "first-unique-letter", title: "First unique letter", summary: "Count first, then look again." },
          ],
        },
        {
          name: "Maths and bits",
          about: "Short algorithms that show up inside bigger ones.",
          lessons: [
            { slug: "gcd", title: "Greatest common divisor", keywords: "gcd hcf euclid", summary: "Replace the bigger number with a remainder." },
            { slug: "prime-sieve", title: "Sieve of Eratosthenes", keywords: "prime numbers", summary: "Cross out multiples, and primes remain." },
            { slug: "fast-power", title: "Fast power", keywords: "binary exponentiation pow", summary: "Halve the exponent instead of multiplying each time." },
            { slug: "count-bits", title: "Count the 1 bits", keywords: "hamming weight set bits", summary: "Remove the last 1 until nothing is left." },
            { slug: "single-number", title: "Single number", keywords: "xor", summary: "Pairs cancel out, and one number stays." },
          ],
        },
        {
          name: "Recursion",
          about: "A function that calls itself with a smaller problem.",
          lessons: [
            { slug: "factorial", title: "Factorial", summary: "Go down to 1, then multiply on the way back." },
            { slug: "tower-of-hanoi", title: "Tower of Hanoi", summary: "Move the small ones away, then the big one." },
          ],
        },
      ],
    },
    {
      slug: "important",
      name: "Important algorithms",
      about: "The patterns behind most coding interview questions.",
      topics: [
        {
          name: "Two pointers",
          about: "Two positions that move towards an answer.",
          lessons: [
            { slug: "pair-with-sum", title: "Pair with a given sum", keywords: "two sum sorted", summary: "Move in from both ends of a sorted array." },
            { slug: "container-with-most-water", title: "Container with most water", summary: "Always move the shorter wall." },
            { slug: "three-sum", title: "Three numbers that make zero", keywords: "3sum three sum", summary: "Fix one, then find a pair." },
            { slug: "sort-three-colours", title: "Sort three colours", keywords: "dutch national flag colors", summary: "Three zones, one pass." },
            { slug: "trapping-rain-water", title: "Trapping rain water", summary: "The lower side decides the water level." },
          ],
        },
        {
          name: "Sliding window",
          about: "A range that grows and shrinks as it moves.",
          lessons: [
            { slug: "maximum-window-sum", title: "Maximum sum of a window", summary: "Add the new number, drop the old one." },
            { slug: "longest-unique-substring", title: "Longest text without repeats", keywords: "substring unique", summary: "Jump past the letter you saw before." },
            { slug: "shortest-subarray-with-sum", title: "Shortest range with a sum", keywords: "minimum size subarray", summary: "Grow until it is enough, then shrink." },
          ],
        },
        {
          name: "Hashing",
          about: "Remember what you have seen, and find it at once.",
          lessons: [
            { slug: "two-sum", title: "Two sum", keywords: "2sum", summary: "Ask whether the missing half came earlier." },
            { slug: "group-anagrams", title: "Group anagrams", summary: "Words with the same sorted letters belong together." },
            { slug: "longest-consecutive-run", title: "Longest run of numbers", keywords: "consecutive sequence", summary: "Only start counting where a run begins." },
          ],
        },
        {
          name: "Prefix sums",
          about: "Add up once, and answer many questions.",
          lessons: [
            { slug: "prefix-sum", title: "Prefix sum", summary: "Any range is one subtraction." },
            { slug: "subarray-sum-equals-k", title: "Ranges with a given sum", keywords: "subarray sum equals k", summary: "Count earlier sums that fit." },
            { slug: "product-except-self", title: "Product except self", summary: "Combine what is on the left and on the right." },
          ],
        },
        {
          name: "One pass",
          about: "Keep the right number in mind and walk once.",
          lessons: [
            { slug: "maximum-subarray", title: "Maximum subarray", keywords: "kadane", summary: "Kadane's algorithm: carry on or start again." },
            { slug: "best-time-to-sell", title: "Best time to buy and sell", keywords: "stock", summary: "Remember the lowest price so far." },
            { slug: "majority-vote", title: "Majority vote", keywords: "boyer moore majority element", summary: "Different votes cancel each other out." },
          ],
        },
        {
          name: "Stack patterns",
          about: "The most recent open item is always on top.",
          lessons: [
            { slug: "valid-parentheses", title: "Valid brackets", keywords: "parentheses", summary: "The last one opened must close first." },
            { slug: "next-greater-element", title: "Next greater element", keywords: "monotonic stack", summary: "Small numbers wait for a bigger one." },
            { slug: "reverse-polish-notation", title: "Reverse Polish notation", keywords: "rpn postfix", summary: "Calculate without brackets." },
          ],
        },
        {
          name: "Linked list patterns",
          about: "Change arrows instead of moving values.",
          lessons: [
            { slug: "reverse-linked-list", title: "Reverse a linked list", summary: "Turn every arrow around." },
            { slug: "middle-of-linked-list", title: "Middle of a linked list", summary: "One runner goes twice as fast." },
            { slug: "linked-list-cycle", title: "Find a loop", keywords: "cycle floyd tortoise hare", summary: "The fast runner catches the slow one." },
            { slug: "merge-sorted-lists", title: "Merge two sorted lists", summary: "Always take the smaller front." },
          ],
        },
        {
          name: "Greedy and intervals",
          about: "Take the best choice now, when that is safe.",
          lessons: [
            { slug: "merge-intervals", title: "Merge intervals", summary: "Sort by start, then join what overlaps." },
            { slug: "activity-selection", title: "Activity selection", keywords: "interval scheduling meeting rooms", summary: "Pick what finishes first." },
            { slug: "jump-game", title: "Jump game", summary: "Track the furthest place you can reach." },
            { slug: "gas-station", title: "Gas station", summary: "A failed start rules out many others." },
          ],
        },
        {
          name: "Binary search patterns",
          about: "Drop half, even when the array is not simply sorted.",
          lessons: [
            { slug: "search-rotated-array", title: "Search a rotated array", summary: "One half is always in order." },
            { slug: "find-peak", title: "Find a peak", summary: "Always walk uphill." },
            { slug: "square-root", title: "Whole square root", keywords: "sqrt", summary: "Search among the possible answers." },
          ],
        },
      ],
    },
    {
      slug: "advanced",
      name: "Advanced",
      about: "Harder ideas. Know the important algorithms first.",
      topics: [
        {
          name: "Backtracking",
          about: "Choose, explore, and undo.",
          lessons: [
            { slug: "subsets", title: "All subsets", keywords: "power set", summary: "Take each number or leave it." },
            { slug: "permutations", title: "All permutations", summary: "Fill the places one by one." },
            { slug: "combination-sum", title: "Combination sum", summary: "Reach a total, using numbers more than once." },
            { slug: "n-queens", title: "N queens", keywords: "chess", summary: "Place queens that do not attack each other." },
          ],
        },
        {
          name: "Searching in text",
          about: "Find a word without starting over each time.",
          lessons: [
            { slug: "kmp-search", title: "Knuth–Morris–Pratt", keywords: "kmp string pattern matching", summary: "Reuse what already matched." },
            { slug: "rabin-karp", title: "Rabin–Karp", keywords: "rolling hash string pattern matching", summary: "Compare numbers before letters." },
          ],
        },
        {
          name: "Advanced arrays and stacks",
          about: "Fast answers to questions that look slow.",
          lessons: [
            { slug: "sliding-window-maximum", title: "Sliding window maximum", keywords: "deque monotonic queue", summary: "Forget numbers that can never win." },
            { slug: "largest-rectangle", title: "Largest rectangle", keywords: "histogram", summary: "Each bar ends at the first lower one." },
            { slug: "quickselect", title: "Quickselect", keywords: "kth largest smallest", summary: "Find the kth smallest without sorting it all." },
            { slug: "next-permutation", title: "Next permutation", summary: "Make the smallest possible step up." },
          ],
        },
        {
          name: "Design a structure",
          about: "Combine simple structures into a better one.",
          lessons: [
            { slug: "lru-cache", title: "LRU cache", keywords: "least recently used", summary: "Drop what was not used for the longest time." },
          ],
        },
        {
          name: "Trees",
          about: "Every node can have a left and a right side.",
          lessons: [
            { slug: "tree-traversals", title: "Preorder, inorder and postorder", keywords: "dfs traversal binary tree", summary: "One walk, three moments to write a node down." },
            { slug: "level-order-traversal", title: "Level order traversal", keywords: "bfs binary tree", summary: "Read the tree one floor at a time." },
            { slug: "tree-height", title: "Height of a tree", keywords: "depth maximum depth", summary: "Ask both children, then add one." },
            { slug: "invert-tree", title: "Invert a binary tree", keywords: "mirror", summary: "Swap the two sides of every node." },
            { slug: "search-tree-find", title: "Find in a search tree", keywords: "bst binary search tree", summary: "Each comparison rules out a whole side." },
            { slug: "search-tree-insert", title: "Add to a search tree", keywords: "bst binary search tree insert", summary: "Search for it, and fill the empty place you reach." },
            { slug: "validate-search-tree", title: "Validate a search tree", keywords: "bst binary search tree", summary: "Pass limits down to every node." },
          ],
        },
        {
          name: "Graphs",
          about: "Nodes that can be connected in any way.",
          lessons: [
            { slug: "breadth-first-search", title: "Breadth-first search", keywords: "bfs shortest path without weights", summary: "Explore in rings, closest nodes first." },
            { slug: "depth-first-search", title: "Depth-first search", keywords: "dfs", summary: "Follow one way to its end, then go back." },
            { slug: "number-of-islands", title: "Number of islands", keywords: "grid flood fill", summary: "Find new land, then mark the whole island." },
            { slug: "bipartite-check", title: "Bipartite check", keywords: "two colouring coloring teams", summary: "Split the nodes into two teams." },
            { slug: "topological-sort", title: "Topological sort", keywords: "course schedule kahn", summary: "Put tasks in an order that respects every arrow." },
            { slug: "dijkstra", title: "Dijkstra's algorithm", keywords: "shortest path weighted", summary: "Always finish the closest node next." },
          ],
        },
        {
          name: "More about trees",
          about: "Topics and questions to know. Explanations come later.",
          lessons: [
            { title: "Tree terms and representation" },
            { title: "Diameter of a tree" },
            { title: "Balanced tree check" },
            { title: "Same tree and mirror tree" },
            { title: "Delete from a search tree", keywords: "bst" },
            { title: "Lowest common ancestor", keywords: "lca" },
            { title: "Path sum" },
            { title: "Kth smallest in a search tree" },
            { title: "Serialize and rebuild a tree" },
            { title: "AVL and red-black trees" },
            { title: "Trie (prefix tree)" },
            { title: "Segment tree" },
            { title: "Fenwick tree" },
          ],
        },
        {
          name: "More about graphs",
          about: "Topics and questions to know. Explanations come later.",
          lessons: [
            { title: "Adjacency list and matrix" },
            { title: "Find a cycle" },
            { title: "Bellman–Ford" },
            { title: "Floyd–Warshall" },
            { title: "Union-find", keywords: "disjoint set dsu" },
            { title: "Kruskal's algorithm" },
            { title: "Prim's algorithm" },
            { title: "Strongly connected components", keywords: "tarjan kosaraju scc" },
            { title: "Bridges and critical points" },
          ],
        },
        {
          name: "Dynamic programming",
          about: "Solve small questions once, write the answers down, and build on them.",
          lessons: [
            { slug: "memoization", title: "Memoization", keywords: "dp tabulation fibonacci cache top down", summary: "Save every answer, so nothing is worked out twice." },
            { slug: "climbing-stairs", title: "Climbing stairs", keywords: "dp tabulation bottom up", summary: "Each step adds up the two before it." },
            { slug: "house-robber", title: "House robber", keywords: "dp", summary: "Take this house, or keep the best so far." },
            { slug: "coin-change", title: "Coin change", keywords: "dp fewest coins", summary: "Try every coin as the last one." },
            { slug: "longest-increasing-subsequence", title: "Longest increasing subsequence", keywords: "dp lis", summary: "Extend the best line that ends on a smaller number." },
            { slug: "unique-paths", title: "Unique paths in a grid", keywords: "dp", summary: "Ways from above plus ways from the left." },
            { slug: "minimum-path-sum", title: "Minimum path sum", keywords: "dp grid cheapest", summary: "Arrive from the cheaper side." },
            { slug: "knapsack", title: "0/1 knapsack", keywords: "dp bag", summary: "For every bag size: skip the item or pack it." },
            { slug: "longest-common-subsequence", title: "Longest common subsequence", keywords: "dp lcs", summary: "Compare two words, one pair of letters at a time." },
            { slug: "edit-distance", title: "Edit distance", keywords: "dp levenshtein", summary: "The fewest changes that turn one word into another." },
          ],
        },
        {
          name: "More about dynamic programming",
          about: "Topics and questions to know. Explanations come later.",
          lessons: [
            { title: "Unbounded knapsack" },
            { title: "Subset sum" },
            { title: "Word break" },
            { title: "Palindrome partitioning" },
            { title: "Matrix chain multiplication" },
            { title: "Stock prices with limits" },
            { title: "Bitmask DP" },
            { title: "DP on trees" },
          ],
        },
      ],
    },
  ],
};
