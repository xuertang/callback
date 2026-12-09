import type { Problem } from "./types";

// Robinhood bank, part A: the question that covers most 2026 phone screens
// and onsite coding rounds (1Point3Acres threads from September and PracHub
// entries, notes read 9 Dec 2026) — the load factor of a dependency graph,
// also told as referral counts — and its leaderboard variant. Judged in
// JavaScript.

export const robinhoodProblemsA: Problem[] = [
  {
    slug: "dependency-load-factor",
    title: "Load Factor of Every Service",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Count the distinct services that depend on each one, directly or through a chain; summing the children's counts double-counts on a diamond, and edges to unknown services must be dropped.",
    prompt: [
      "A deployment system knows a list of services and a list of dependency edges. The edge `[a, b]` means that `a` depends on `b`. The **load factor** of a service is the number of distinct services that depend on it, directly or through a chain of dependencies.",
      "",
      "Implement `loadFactors(nodes, edges)` and return one count per entry of `nodes`, in the same order.",
      "",
      "- Service names in `nodes` are distinct.",
      "- An edge that names a service missing from `nodes` is ignored, as if it were not in the list. A chain does not pass through an unknown service.",
      "- The same edge may be listed more than once and counts once.",
      "- The dependencies never form a cycle.",
      "",
      "```",
      'nodes = ["A", "B", "C", "D"]',
      'edges = [["B", "A"], ["C", "A"], ["D", "B"], ["D", "C"]]',
      "-> [3, 1, 1, 0]      B, C and D all depend on A; D is counted once",
      "```",
      "",
      "The same question is asked as *service load factor*, *system dependency load factor*, *trigger counts* and *employee referral counts* (`a` was referred by `b`). It is the most reported Robinhood coding question, in the phone screen and again in the onsite.",
    ].join("\n"),
    hints: [
      "Reverse the edges first: for each service, the list of services that depend on it directly. The answer for a service is everything reachable in that reversed graph.",
      "Ask whether the graph is a tree or a DAG. On a tree, `1 + count(child)` summed over children is right. On a DAG it counts a shared descendant once per path, so the diamond `D -> B -> A`, `D -> C -> A` gives A four instead of three.",
      "Memoize the **set** of dependents per service, not the count, and take the union over children. Drop every edge with an unknown endpoint before building anything.",
    ],
    solution: [
      "## Approach",
      "",
      "Build `dependents[b]`, the services that depend on `b` directly, keeping only edges whose two ends are both in `nodes`. The load factor of `u` is the size of the set reachable from `u` in that graph. A depth-first search with a memo of **sets** computes it: the set for `u` is the union, over each direct dependent `v`, of `v` itself and the set for `v`. Because the union removes repeats, a service reached along two paths is counted once, and listing an edge twice changes nothing.",
      "",
      "Time is O(V · (V + E)) and space O(V²) in the worst case, since each service may hold a set of up to V names. Say that out loud; a bitset per service (a big integer, one bit per node) cuts the constant by the machine word size.",
      "",
      "## Follow-ups reported",
      "",
      "- **Cycles.** Detect them with three-colour DFS or with Kahn's in-degree count (a cycle exists when fewer than V nodes are emitted). Inside a cycle every member depends on every other, so collapse strongly connected components first if the interviewer wants an answer anyway.",
      "- **Deep graphs.** Recursion overflows the stack on a long chain. Process nodes in reverse topological order with an explicit queue so every dependent's set is finished before it is merged.",
      "- **A single reachability query.** One BFS from the node; no memo needed.",
      "",
      "## Worth saying out loud",
      "",
      "- A candidate who assumed every node was reachable and every edge valid passed three of four test cases. The unknown-service rule is in the prompt for that reason.",
      "- Robinhood grades correctness first: write the diamond and the unknown-edge case as tests before optimising anything.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string[]} nodes - distinct service names
 * @param {string[][]} edges - [a, b]: a depends on b
 * @returns {number[]} for each node, how many distinct services depend on it
 */
function loadFactors(nodes, edges) {
  // Your code here
  return [];
}
`,
      solutionCode: `function loadFactors(nodes, edges) {
  const known = new Set(nodes);
  const dependents = new Map(nodes.map((n) => [n, []])); // b -> services that depend on b
  for (const [a, b] of edges) {
    if (known.has(a) && known.has(b)) dependents.get(b).push(a); // drop edges to unknown services
  }

  const memo = new Map(); // service -> Set of everything that depends on it
  const reach = (u) => {
    if (memo.has(u)) return memo.get(u);
    const all = new Set();
    for (const v of dependents.get(u)) {
      all.add(v);
      for (const w of reach(v)) all.add(w); // a union, so a diamond counts once
    }
    memo.set(u, all);
    return all;
  };
  return nodes.map((n) => reach(n).size);
}
`,
      entry: "loadFactors",
      tests: [
        { name: "No edges", input: [["A", "B"], []], expected: [0, 0] },
        {
          name: "A chain",
          input: [
            ["A", "B", "C"],
            [
              ["B", "A"],
              ["C", "B"],
            ],
          ],
          expected: [2, 1, 0],
        },
        {
          name: "A diamond counts the shared dependent once",
          input: [
            ["A", "B", "C", "D"],
            [
              ["B", "A"],
              ["C", "A"],
              ["D", "B"],
              ["D", "C"],
            ],
          ],
          expected: [3, 1, 1, 0],
        },
        {
          name: "Edges to unknown services are ignored",
          input: [
            ["A", "B"],
            [
              ["B", "A"],
              ["X", "A"],
              ["B", "Y"],
              ["X", "Y"],
            ],
          ],
          expected: [1, 0],
        },
        {
          name: "A chain does not pass through an unknown service",
          input: [
            ["A", "C"],
            [
              ["B", "A"],
              ["C", "B"],
            ],
          ],
          expected: [0, 0],
        },
        {
          name: "A repeated edge counts once",
          input: [
            ["A", "B"],
            [
              ["B", "A"],
              ["B", "A"],
            ],
          ],
          expected: [1, 0],
        },
        {
          name: "Two stacked diamonds",
          input: [
            ["A", "B", "C", "D", "E", "F", "G"],
            [
              ["B", "A"],
              ["C", "A"],
              ["D", "B"],
              ["D", "C"],
              ["E", "D"],
              ["F", "D"],
              ["G", "E"],
              ["G", "F"],
            ],
          ],
          expected: [6, 4, 4, 3, 1, 1, 0],
        },
        {
          name: "Answers follow the order of nodes",
          input: [
            ["web", "db", "cache", "auth", "queue"],
            [
              ["web", "auth"],
              ["auth", "db"],
              ["web", "cache"],
              ["cache", "db"],
              ["queue", "db"],
            ],
          ],
          expected: [0, 4, 1, 1, 0],
        },
        { name: "No services", input: [[], [["A", "B"]]], expected: [] },
      ],
    },
  },
  {
    slug: "referral-leaderboard",
    title: "Referral Leaderboard",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Referrals arrive in time order and each person can be referred once; count direct and indirect referrals and print the top three, by count and then name.",
    prompt: [
      "Users join the platform through referrals. You are given two arrays of equal length in chronological order: `referrers[i]` referred `newUsers[i]`. A user's **referral count** is the number of users they brought in directly or indirectly: if A refers B and B refers C, then A has 2 and B has 1.",
      "",
      "Implement `referralLeaderboard(referrers, newUsers)`.",
      "",
      "- Anyone who has appeared in an earlier event, in either array, is already on the platform. A referral whose new user is already on the platform, or is the referrer, is ignored: nobody gains a count from it.",
      "- Return the three users with the highest referral counts as strings `\"name count\"`, highest count first and names in ascending order on a tie. Users with no referrals are left out, so the list may be shorter than three.",
      "",
      "```",
      'referrers = ["A", "B", "C"]',
      'newUsers  = ["B", "C", "D"]',
      '-> ["A 3", "B 2", "C 1"]',
      "```",
      "",
      "This is the leaderboard variant of the load-factor question. Up to 100,000 events.",
    ].join("\n"),
    hints: [
      "Because a person is referred at most once and only before they have referred anyone, the referral graph is a forest: every user has at most one parent, and a new user has no descendants yet.",
      "So a successful referral adds exactly one to the referrer and to each of the referrer's ancestors. Keep a parent map and walk up.",
      "Track who is on the platform separately from the parent map: a root user has no parent but still cannot be referred later.",
    ],
    solution: [
      "## Approach",
      "",
      "Keep three maps: who is on the platform, each referred user's parent, and each user's count. For an event, mark the referrer as on the platform; if the new user is already there, skip the event. Otherwise record the parent and walk from the referrer up the parent chain, adding one at every step. The new user cannot have referrals of their own yet, so one is all any ancestor gains. Finally sort the counted users by count descending and name ascending, and format the first three.",
      "",
      "The walk costs the depth of the chain, so the worst case is O(n²) on a single long chain and O(n log n) for the sort otherwise. If the interviewer pushes on the chain, defer the counting: build the forest first, then one post-order pass gives every subtree size in O(n).",
      "",
      "## Worth saying out loud",
      "",
      "- Why this is easier than the general load factor: the one-referral rule makes the graph a forest, so there is no diamond and counts can be summed.",
      "- State the rule for a repeated or invalid referral before coding; the reported prompt says a user on the platform cannot be referred again, and this version ignores such an event.",
      "- For a live leaderboard, keep the counts in an ordered structure keyed by (count, name) or a heap of size three refreshed on each update.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string[]} referrers
 * @param {string[]} newUsers - referrers[i] referred newUsers[i], in time order
 * @returns {string[]} up to three "name count" strings, highest count first
 */
function referralLeaderboard(referrers, newUsers) {
  // Your code here
  return [];
}
`,
      solutionCode: `function referralLeaderboard(referrers, newUsers) {
  const onPlatform = new Set();
  const parent = new Map(); // referred user -> who referred them
  const counts = new Map();

  for (let i = 0; i < referrers.length; i++) {
    const referrer = referrers[i];
    const user = newUsers[i];
    onPlatform.add(referrer);
    if (onPlatform.has(user)) continue; // already a user: the referral is ignored
    onPlatform.add(user);
    parent.set(user, referrer);
    // The new user has no referrals yet, so each ancestor gains exactly one.
    for (let u = referrer; u !== undefined; u = parent.get(u)) {
      counts.set(u, (counts.get(u) || 0) + 1);
    }
  }

  return [...counts]
    .sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0))
    .slice(0, 3)
    .map(([name, count]) => name + " " + count);
}
`,
      entry: "referralLeaderboard",
      tests: [
        {
          name: "Prompt example: a chain",
          input: [
            ["A", "B", "C"],
            ["B", "C", "D"],
          ],
          expected: ["A 3", "B 2", "C 1"],
        },
        { name: "No events", input: [[], []], expected: [] },
        { name: "One referral", input: [["A"], ["B"]], expected: ["A 1"] },
        {
          name: "Ties are broken by name",
          input: [
            ["M", "M", "K", "K", "C"],
            ["A", "B", "D", "E", "F"],
          ],
          expected: ["K 2", "M 2", "C 1"],
        },
        {
          name: "A user already on the platform cannot be referred",
          input: [
            ["A", "C", "A"],
            ["B", "B", "C"],
          ],
          expected: ["A 1"],
        },
        {
          name: "A referrer cannot be referred later",
          input: [
            ["A", "B"],
            ["B", "A"],
          ],
          expected: ["A 1"],
        },
        {
          name: "A self-referral is ignored",
          input: [
            ["A", "A"],
            ["A", "B"],
          ],
          expected: ["A 1"],
        },
        {
          name: "Branches, cut to the top three",
          input: [
            ["A", "B", "B", "D", "F", "G"],
            ["B", "C", "D", "E", "G", "H"],
          ],
          expected: ["A 4", "B 3", "F 2"],
        },
        {
          name: "Four users tied for three places",
          input: [
            ["X", "Y", "W", "V"],
            ["x1", "y1", "w1", "v1"],
          ],
          expected: ["V 1", "W 1", "X 1"],
        },
      ],
    },
  },
];
