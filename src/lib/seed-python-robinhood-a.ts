import type { JudgeLanguage } from "./types";

// Python judges for the Robinhood bank, part one: the graph, inventory and
// request-replay problems (seed-robinhood-a.ts, -b.ts and -c.ts). Keyed by
// slug and merged into judge.python by the seed script like seed-python.ts.

const ORDER_SHARES = `def order_shares(quantity, price):
    # "$4200" is a dollar amount: cents * 100 / price in cents, rounded down
    if quantity[0] == "$":
        return int(quantity[1:]) * 100 // int(price)
    return int(quantity)
`;

export const robinhoodPythonJudgesA: Record<string, JudgeLanguage> = {
  "dependency-load-factor": {
    entry: "load_factors",
    starterCode: `def load_factors(nodes, edges):
    """edges are [a, b]: a depends on b. Return, for each node in order,
    how many distinct services depend on it directly or indirectly."""
    # Your code here
    return []
`,
    solutionCode: `def load_factors(nodes, edges):
    known = set(nodes)
    dependents = {n: [] for n in nodes}  # b -> services that depend on b
    for a, b in edges:
        if a in known and b in known:  # drop edges to unknown services
            dependents[b].append(a)

    memo = {}  # service -> set of everything that depends on it

    def reach(u):
        if u not in memo:
            everything = set()
            for v in dependents[u]:
                everything.add(v)
                everything |= reach(v)  # a union, so a diamond counts once
            memo[u] = everything
        return memo[u]

    return [len(reach(n)) for n in nodes]
`,
  },
  "referral-leaderboard": {
    entry: "referral_leaderboard",
    starterCode: `def referral_leaderboard(referrers, new_users):
    """referrers[i] referred new_users[i], in time order. Return up to three
    "name count" strings, highest count first, ties by name."""
    # Your code here
    return []
`,
    solutionCode: `def referral_leaderboard(referrers, new_users):
    on_platform = set()
    parent = {}  # referred user -> who referred them
    counts = {}

    for referrer, user in zip(referrers, new_users):
        on_platform.add(referrer)
        if user in on_platform:  # already a user: the referral is ignored
            continue
        on_platform.add(user)
        parent[user] = referrer
        # The new user has no referrals yet, so each ancestor gains exactly one.
        u = referrer
        while u is not None:
            counts[u] = counts.get(u, 0) + 1
            u = parent.get(u)

    ranked = sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:3]
    return [f"{name} {count}" for name, count in ranked]
`,
  },
  "fractional-share-inventory": {
    entry: "fractional_inventory",
    starterCode: `def fractional_inventory(orders, inventory):
    """orders are [symbol, "B" | "S", quantity, price] with numbers in
    hundredths; inventory is [symbol, quantity] pairs.
    Return the [symbol, quantity] pairs after the last order."""
    # Your code here
    return inventory
`,
    solutionCode: `${ORDER_SHARES}

def fractional_inventory(orders, inventory):
    held = {symbol: int(quantity) for symbol, quantity in inventory}
    for symbol, side, quantity, price in orders:
        shares = order_shares(quantity, price)
        before = held.get(symbol, 0)
        raw = before - shares if side == "B" else before + shares
        # Whole shares traded with the exchange move raw by a multiple of 100
        # into 0..99; Python's % is already non-negative.
        held[symbol] = raw % 100
    return [[symbol, str(quantity)] for symbol, quantity in held.items()]
`,
  },
  "fractional-share-inventory-log": {
    entry: "inventory_log",
    starterCode: `def inventory_log(orders, inventory):
    """Same rules as fractional_inventory. Return one
    [symbol, before, after, exchange] entry per order."""
    # Your code here
    return []
`,
    solutionCode: `${ORDER_SHARES}

def inventory_log(orders, inventory):
    held = {symbol: int(quantity) for symbol, quantity in inventory}
    log = []
    for symbol, side, quantity, price in orders:
        shares = order_shares(quantity, price)
        before = held.get(symbol, 0)
        raw = before - shares if side == "B" else before + shares
        after = raw % 100
        # What turned raw into after came from the exchange: > 0 bought, < 0 sold.
        log.append([symbol, before, after, (after - raw) // 100])
        held[symbol] = after
    return log
`,
  },
  "friend-requests-and-transfers": {
    entry: "process_requests",
    starterCode: `def process_requests(requests):
    """requests are ["register", user, amount], ["friend", request_id, from, to],
    ["accept", request_id, original_id], ["transfer", request_id, from, to, amount]
    or ["balance", user]. Return one result per request."""
    # Your code here
    return []
`,
    solutionCode: `def process_requests(requests):
    balance = {}
    friends = {}  # user -> set of friends
    pending = {}  # friend request id -> (sender, recipient)
    used = set()  # every request id seen so far

    def fresh(request_id):
        # A request id works once, whether or not its request succeeded.
        if request_id in used:
            return False
        used.add(request_id)
        return True

    def register(user, amount):
        if user in balance or amount < 0:
            return False
        balance[user] = amount
        friends[user] = set()
        return True

    def friend(request_id, sender, recipient):
        if not fresh(request_id):
            return False
        if sender not in balance or recipient not in balance or sender == recipient:
            return False
        if recipient in friends[sender]:
            return False
        pending[request_id] = (sender, recipient)
        return True

    def accept(request_id, original_id):
        if not fresh(request_id):
            return False
        pair = pending.pop(original_id, None)  # a second accept finds nothing
        if pair is None:
            return False
        friends[pair[0]].add(pair[1])
        friends[pair[1]].add(pair[0])
        return True

    def transfer(request_id, sender, recipient, amount):
        if not fresh(request_id):
            return False
        if sender not in balance or recipient not in balance:
            return False
        if recipient not in friends[sender] or amount <= 0 or balance[sender] < amount:
            return False
        # Every check has passed, so the two writes cannot leave a half-done transfer.
        balance[sender] -= amount
        balance[recipient] += amount
        return True

    def get_balance(user):
        return balance.get(user, -1)

    handlers = {
        "register": register,
        "friend": friend,
        "accept": accept,
        "transfer": transfer,
        "balance": get_balance,
    }
    return [handlers[kind](*args) for kind, *args in requests]
`,
  },
  "top-words-in-a-book": {
    entry: "top_words",
    starterCode: `def top_words(book, k):
    """Return the k most frequent words, most frequent first,
    ties in alphabetical order."""
    # Your code here
    return []
`,
    solutionCode: `import heapq
import re
from collections import Counter


def top_words(book, k):
    # Letters, with apostrophes allowed only between letters: don't, o'clock.
    counts = Counter(re.findall(r"[a-z]+(?:'[a-z]+)*", book.lower()))
    # A heap selection: O(u log k) for u distinct words.
    return heapq.nsmallest(k, counts, key=lambda word: (-counts[word], word))
`,
  },
};
