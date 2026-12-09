import type { Problem } from "./types";

// Robinhood bank, part C: the friendship and money-transfer simulation from
// the onsite coding round (1Point3Acres, 15 Sep 2026; PracHub lists the same
// shape as "parse requests and compute balances") and the top-10 words
// question from the full-stack phone screen (11 and 16 Sep 2026), whose
// follow-ups turn into a scale discussion. Judged in JavaScript.

export const robinhoodProblemsC: Problem[] = [
  {
    slug: "friend-requests-and-transfers",
    title: "Friend Requests and Money Transfers",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Replay register, friend, accept and transfer requests in memory: an accept carries only the original request id, ids are single-use, and a failed transfer leaves every balance untouched.",
    prompt: [
      "A payments app lets users send money to their friends. Implement `processRequests(requests)`, which replays a list of requests in order and returns one result per request: `true` or `false` for a request that changes state, and a number for a balance query.",
      "",
      '- `["register", user, amount]` creates `user` with a starting balance. It fails if the user already exists or `amount` is negative.',
      '- `["friend", requestId, from, to]` sends a friend request. It fails unless both users exist, are different people, and are not friends already.',
      '- `["accept", requestId, originalId]` accepts the friend request that was sent with the id `originalId`. It carries no user names. It fails unless `originalId` belongs to a friend request that succeeded and has not been accepted yet. On success the two users are friends, in both directions.',
      '- `["transfer", requestId, from, to, amount]` moves `amount` from one user to the other. It fails unless both users exist, they are friends, `amount` is positive and `from` holds at least `amount`. A failed transfer changes no balance.',
      '- `["balance", user]` returns the user\'s balance, or `-1` for an unknown user.',
      "",
      "**Request ids are single-use.** A friend, accept or transfer request whose own `requestId` was carried by any earlier request fails and changes nothing, whether that earlier request succeeded or failed.",
      "",
      "```",
      '["register", "ann", 100]            -> true',
      '["register", "bo", 50]              -> true',
      '["friend", "r1", "ann", "bo"]       -> true',
      '["transfer", "r2", "ann", "bo", 30] -> false     not friends yet',
      '["accept", "r3", "r1"]              -> true',
      '["transfer", "r4", "ann", "bo", 30] -> true',
      '["balance", "bo"]                   -> 80',
      "```",
      "",
      "Amounts are integers. The candidate who reported this round wrote that the interviewer mostly wanted the rules clarified before any code, and PracHub lists a separate entry for exactly that conversation.",
    ].join("\n"),
    hints: [
      "Four maps carry everything: balances by user, a friend set per user, pending friend requests by id (holding the pair), and the set of ids already used.",
      "Validate completely before mutating. A transfer checks the id, both users, the friendship, the amount and the balance, and only then touches the two balances.",
      "Removing a request from the pending map when it is accepted is what makes a second accept of the same request fail.",
    ],
    solution: [
      "## Approach",
      "",
      "State is a balance map, a friend set per user, a map from a pending friend request's id to its pair of users, and the set of request ids seen so far. Each handler first checks its own id against that set and records it, so a reused id fails whatever happened the first time. Then it validates everything it needs, and only when every check has passed does it change state: the pending map for a friend request, the two friend sets for an accept (deleting the pending entry), the two balances for a transfer. Because nothing is written before the last check, a failed request has no partial effect and there is nothing to roll back.",
      "",
      "Every request is O(1).",
      "",
      "## Questions to ask before coding",
      "",
      "- Can either party accept, or only the recipient? Here the accept carries no user at all, so the pair has to be looked up from the original id.",
      "- Does a duplicate request id fail, and does a failed request consume its id?",
      "- Can a second friend request be sent while one is pending, and is unfriending in scope?",
      "- Are amounts integers (cents), and is a zero transfer an error?",
      "",
      "## Follow-ups reported",
      "",
      "- **Two transfers at once.** Make the debit and the credit one atomic step. With a lock per account, always take the two locks in sorted user-id order so that transfers in opposite directions cannot deadlock.",
      "- **Durability.** Request ids become idempotency keys stored with the result, in the same transaction as the balance change, and balances become entries in a ledger.",
      "- **Logging and validation.** Return a reason with each failure; the checks are already separate, so it is one line each.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {Array<Array<string | number>>} requests
 *   ["register", user, amount] | ["friend", requestId, from, to] |
 *   ["accept", requestId, originalId] | ["transfer", requestId, from, to, amount] |
 *   ["balance", user]
 * @returns {Array<boolean | number>} one result per request
 */
function processRequests(requests) {
  // Your code here
  return [];
}
`,
      solutionCode: `function processRequests(requests) {
  const balance = new Map();
  const friends = new Map(); // user -> Set of friends
  const pending = new Map(); // friend request id -> [from, to]
  const used = new Set(); // every request id seen so far

  // A request id works once, whether or not the request that carried it succeeded.
  const fresh = (id) => {
    if (used.has(id)) return false;
    used.add(id);
    return true;
  };

  const handlers = {
    register(user, amount) {
      if (balance.has(user) || amount < 0) return false;
      balance.set(user, amount);
      friends.set(user, new Set());
      return true;
    },
    friend(id, from, to) {
      if (!fresh(id)) return false;
      if (!balance.has(from) || !balance.has(to) || from === to) return false;
      if (friends.get(from).has(to)) return false;
      pending.set(id, [from, to]);
      return true;
    },
    accept(id, originalId) {
      if (!fresh(id)) return false;
      const pair = pending.get(originalId);
      if (!pair) return false;
      pending.delete(originalId); // a second accept of the same request fails
      friends.get(pair[0]).add(pair[1]);
      friends.get(pair[1]).add(pair[0]);
      return true;
    },
    transfer(id, from, to, amount) {
      if (!fresh(id)) return false;
      if (!balance.has(from) || !balance.has(to)) return false;
      if (!friends.get(from).has(to) || amount <= 0 || balance.get(from) < amount) return false;
      // Every check has passed, so the two writes cannot leave a half-done transfer.
      balance.set(from, balance.get(from) - amount);
      balance.set(to, balance.get(to) + amount);
      return true;
    },
    balance(user) {
      return balance.has(user) ? balance.get(user) : -1;
    },
  };

  return requests.map(([type, ...args]) => handlers[type](...args));
}
`,
      entry: "processRequests",
      tests: [
        {
          name: "Register, befriend, transfer",
          input: [
            [
              ["register", "ann", 100],
              ["register", "bo", 50],
              ["friend", "r1", "ann", "bo"],
              ["accept", "r2", "r1"],
              ["transfer", "r3", "ann", "bo", 30],
              ["balance", "ann"],
              ["balance", "bo"],
            ],
          ],
          expected: [true, true, true, true, true, 70, 80],
        },
        {
          name: "A pending request is not a friendship",
          input: [
            [
              ["register", "a", 10],
              ["register", "b", 0],
              ["friend", "r1", "a", "b"],
              ["transfer", "r2", "a", "b", 5],
              ["accept", "r3", "r1"],
              ["transfer", "r4", "a", "b", 5],
              ["balance", "a"],
              ["balance", "b"],
            ],
          ],
          expected: [true, true, true, false, true, true, 5, 5],
        },
        {
          name: "Insufficient funds change nothing; the exact balance is allowed",
          input: [
            [
              ["register", "a", 10],
              ["register", "b", 0],
              ["friend", "r1", "a", "b"],
              ["accept", "r2", "r1"],
              ["transfer", "r3", "a", "b", 11],
              ["balance", "a"],
              ["transfer", "r4", "a", "b", 10],
              ["balance", "a"],
              ["balance", "b"],
              ["transfer", "r5", "b", "a", 0],
            ],
          ],
          expected: [true, true, true, true, false, 10, true, 0, 10, false],
        },
        {
          name: "A request id works once",
          input: [
            [
              ["register", "a", 10],
              ["register", "b", 10],
              ["friend", "r1", "a", "b"],
              ["friend", "r1", "b", "a"],
              ["accept", "r1", "r1"],
              ["accept", "r2", "r1"],
              ["accept", "r3", "r1"],
              ["transfer", "r2", "a", "b", 1],
              ["transfer", "r4", "a", "b", 1],
            ],
          ],
          expected: [true, true, true, false, false, true, false, false, true],
        },
        {
          name: "A failed request still uses up its id",
          input: [
            [
              ["register", "a", 5],
              ["register", "b", 5],
              ["transfer", "t1", "a", "b", 1],
              ["friend", "t1", "a", "b"],
              ["friend", "f1", "a", "b"],
              ["accept", "f2", "f1"],
              ["transfer", "t1", "a", "b", 1],
              ["transfer", "t2", "a", "b", 1],
              ["balance", "a"],
            ],
          ],
          expected: [true, true, false, false, true, true, false, true, 4],
        },
        {
          name: "Validation of users and requests",
          input: [
            [
              ["register", "a", 10],
              ["register", "a", 20],
              ["register", "b", -1],
              ["balance", "b"],
              ["friend", "r1", "a", "b"],
              ["friend", "r2", "a", "a"],
              ["register", "b", 0],
              ["friend", "r3", "a", "b"],
              ["accept", "r4", "r9"],
              ["accept", "r5", "r3"],
              ["friend", "r6", "b", "a"],
              ["balance", "a"],
            ],
          ],
          expected: [true, false, false, -1, false, false, true, true, false, true, false, 10],
        },
        {
          name: "Friendship is mutual but not transitive",
          input: [
            [
              ["register", "a", 10],
              ["register", "b", 10],
              ["register", "c", 10],
              ["friend", "r1", "a", "b"],
              ["accept", "r2", "r1"],
              ["friend", "r3", "b", "c"],
              ["accept", "r4", "r3"],
              ["transfer", "r5", "b", "a", 3],
              ["transfer", "r6", "a", "c", 1],
              ["transfer", "r7", "c", "b", 4],
              ["balance", "a"],
              ["balance", "b"],
              ["balance", "c"],
            ],
          ],
          expected: [true, true, true, true, true, true, true, true, false, true, 13, 11, 6],
        },
        {
          name: "Two pending requests between the same pair",
          input: [
            [
              ["register", "a", 1],
              ["register", "b", 1],
              ["friend", "r1", "a", "b"],
              ["friend", "r2", "b", "a"],
              ["accept", "r3", "r1"],
              ["accept", "r4", "r2"],
              ["accept", "r5", "r2"],
            ],
          ],
          expected: [true, true, true, true, true, true, false],
        },
        {
          name: "Only a friend request can be accepted",
          input: [
            [
              ["register", "a", 5],
              ["register", "b", 5],
              ["friend", "r1", "a", "b"],
              ["accept", "r2", "r1"],
              ["transfer", "r3", "a", "b", 1],
              ["accept", "r4", "r3"],
              ["accept", "r5", "r2"],
            ],
          ],
          expected: [true, true, true, true, true, false, false],
        },
      ],
    },
  },
  {
    slug: "top-words-in-a-book",
    title: "Top 10 Words in a Book",
    category: "algorithms",
    difficulty: "easy",
    companies: ["robinhood"],
    summary:
      "Tokenise, count and select the k most frequent words with a stated tie-break; the follow-ups scale the same answer to a book larger than memory and then to many machines.",
    prompt: [
      "Given the text of a book, return its most frequent words. Implement `topWords(book, k)`; the interview asks for `k = 10`.",
      "",
      "- A **word** is a run of ASCII letters that may contain apostrophes between letters, so `don't` is one word and the quotes around `'hello'` are not part of it. Any other character separates words. Words are compared case-insensitively and returned in lower case.",
      "- Return the `k` most frequent words, most frequent first. Words with the same count are ordered alphabetically. If the book has fewer than `k` distinct words, return them all.",
      "",
      "```",
      'topWords("The cat and the hat. The cat sat.", 10)',
      '-> ["the", "cat", "and", "hat", "sat"]',
      "```",
      "",
      "The reported sample output ordered tied words in no recognisable way, so ask for the tie-break; this version fixes it so that the answer is unique. Expect the round to continue with: what if the book does not fit in memory, what if even the distinct words do not, and what if you have many machines?",
    ].join("\n"),
    hints: [
      "Two steps: a counter keyed by lower-cased word, then a selection of the top `k` by `(-count, word)`.",
      "For the selection, a full sort is O(u log u) for u distinct words. A heap of size `k` is O(u log k) and is what the interviewer wants to hear when u is large.",
      "A book has far more words than distinct words. That observation answers the first scale follow-up: stream the text and keep only the counter.",
    ],
    solution: [
      "## Approach",
      "",
      "Lower-case the text and pull out the words with one regular expression, letters with optional interior apostrophes. Count them in a hash map. Then order the distinct words by count descending and word ascending, and take the first `k`. Counting is O(n) in the length of the text. Sorting all u distinct words is O(u log u); a min-heap that never holds more than `k` entries does the selection in O(u log k), and quickselect does it in O(u) on average.",
      "",
      "## The scale follow-ups",
      "",
      "- **The book is larger than memory.** Read it line by line or in chunks and update the counter as you go. Memory is proportional to the distinct words, which is far smaller than the text. Take care with a word split across two chunks.",
      "- **The distinct words do not fit either.** Hash each word to one of P partition files, so every occurrence of a word lands in the same file. Count each file on its own, take its top `k`, and merge the P lists. The global top `k` must be among the per-partition winners because no word is split between partitions.",
      "- **Many machines.** That is MapReduce: mappers emit `(word, 1)` with a combiner that pre-sums locally, the shuffle partitions by word hash, each reducer sums and keeps its top `k`, and a final step merges the reducers' lists. Splitting by position in the text instead of by word hash is the classic mistake, since a word's count would then be spread over machines and local top-k lists could miss the true winner.",
      "",
      "## Worth saying out loud",
      "",
      "- Define a word before writing the regular expression: case, apostrophes, hyphens, digits.",
      "- Robinhood runs the code, so test the tie-break and a book with fewer than `k` distinct words.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string} book
 * @param {number} k
 * @returns {string[]} the k most frequent words, most frequent first, ties alphabetical
 */
function topWords(book, k) {
  // Your code here
  return [];
}
`,
      solutionCode: `function topWords(book, k) {
  // Letters, with apostrophes allowed only between letters: don't, o'clock.
  const words = book.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g) || [];
  const counts = new Map();
  for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);

  // A size-k heap would make this O(u log k); the sort keeps the reference short.
  return [...counts]
    .sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))
    .slice(0, k)
    .map(([word]) => word);
}
`,
      entry: "topWords",
      tests: [
        {
          name: "Prompt example",
          input: ["The cat and the hat. The cat sat.", 10],
          expected: ["the", "cat", "and", "hat", "sat"],
        },
        {
          name: "Only the top k",
          input: ["The cat and the hat. The cat sat.", 2],
          expected: ["the", "cat"],
        },
        {
          name: "Case and punctuation",
          input: ["Fish, fish; FISH! One fish -- two fish?", 10],
          expected: ["fish", "one", "two"],
        },
        {
          name: "Apostrophes inside a word, quotes around it",
          input: ["Don't stop. 'Don't' they said, don't.", 10],
          expected: ["don't", "said", "stop", "they"],
        },
        { name: "An empty book", input: ["", 10], expected: [] },
        { name: "No words at all", input: ["123 -- 456 !!", 10], expected: [] },
        {
          name: "More than ten distinct words",
          input: ["a a a a b b b c c c d d e e f g h i j k l m", 10],
          expected: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"],
        },
        {
          name: "Digits separate words",
          input: ["abc123def abc", 10],
          expected: ["abc", "def"],
        },
        {
          name: "Hyphens, newlines and tabs separate words",
          input: ["well-known\nwell known\twell", 10],
          expected: ["well", "known"],
        },
      ],
    },
  },
];
