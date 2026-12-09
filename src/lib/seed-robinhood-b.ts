import type { Problem } from "./types";

// Robinhood bank, part B: the fractional-share inventory question from the
// onsite coding round (1Point3Acres threads of 3 Sep, 2 Oct and 11 Oct 2026)
// and the trade log that interviewers ask for as a follow-up and expect to
// be coded. Judged in JavaScript.

const NUMBERS = [
  "Every number is a string of digits in **hundredths**: the quantity `\"150\"` is 1.50 shares and the price `\"1000\"` is $10.00. A quantity that starts with `$` is a dollar amount in the same notation, `\"$4200\"` being $42.00, and is converted to shares at the order's price, rounded **down** to a hundredth of a share:",
  "",
  "```",
  "shares = floor(amount * 100 / price)      all three in hundredths",
  "```",
];

const FILLS = [
  "Sides are from the customer's point of view, and the firm must keep `0 <= inventory < 1 share` of every symbol after every order:",
  "",
  "- `\"B\"`: the customer buys. The firm fills the order from its inventory. When the inventory is too small, it first buys whole shares from the exchange, the fewest that cover the order.",
  "- `\"S\"`: the customer sells. The shares go into the inventory, and the firm then sells whole shares to the exchange until less than one share is left.",
];

const HELPERS = `function orderShares(quantity, price) {
  // "$4200" is a dollar amount: cents * 100 / price in cents, rounded down
  return quantity[0] === "$"
    ? Math.floor((Number(quantity.slice(1)) * 100) / Number(price))
    : Number(quantity);
}
`;

export const robinhoodProblemsB: Problem[] = [
  {
    slug: "fractional-share-inventory",
    title: "Fractional Share Inventory",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Fill fractional orders from the firm's own inventory, trading whole shares with the exchange so that less than one share is ever held; all arithmetic stays in integer hundredths.",
    prompt: [
      "A broker lets customers trade fractions of a share, but the exchange only trades whole shares. The firm keeps a small inventory of each symbol to bridge the gap. Implement `fractionalInventory(orders, inventory)`, which replays the orders and returns the inventory that is left.",
      "",
      "An order is `[symbol, side, quantity, price]`, and `inventory` is a list of `[symbol, quantity]` pairs, each below one share.",
      "",
      ...NUMBERS,
      "",
      ...FILLS,
      "",
      "Return `[symbol, quantity]` pairs with the quantity as a string of hundredths: first the symbols of the starting inventory in their given order, then any other symbol in the order it was first traded. A symbol that was not in the starting inventory starts at zero, and a symbol left with nothing is still listed, as `\"0\"`.",
      "",
      "```",
      'inventory [["AAPL", "99"]], order ["AAPL", "B", "42", "100"]   -> [["AAPL", "57"]]',
      'inventory [["AAPL", "50"]], order ["AAPL", "B", "$42", "100"]  -> [["AAPL", "8"]]',
      'inventory [["AAPL", "20"]], order ["AAPL", "B", "50", "100"]   -> [["AAPL", "70"]]   one share bought',
      "```",
      "",
      "Quantities, amounts and prices are below 10^9 hundredths, and prices are positive.",
    ].join("\n"),
    hints: [
      "Parse every number to an integer count of hundredths and never leave integers. Saying *no floats* before you are asked is the correctness signal this question looks for.",
      "Work out what the inventory would be with no exchange trade: `before - shares` for a buy, `before + shares` for a sell. The exchange trade then moves that number by a multiple of 100 into the range 0 to 99.",
      "That is a remainder. In languages where `%` keeps the sign of the dividend, add 100 and take the remainder again.",
    ],
    solution: [
      "## Approach",
      "",
      "Hold the inventory as integer hundredths per symbol, in a map that remembers insertion order. For each order, compute the share quantity: the integer itself, or `floor(cents * 100 / price)` for a dollar amount. A buy takes the quantity out of the inventory and a sell adds it, which gives a raw value that may be negative or at least 100. Trading whole shares with the exchange changes the raw value by a multiple of 100, and the rule *fewest shares that cover the order* on one side and *until less than one share is left* on the other both land on the same place: `raw mod 100`, taken as a non-negative remainder.",
      "",
      "Each order is O(1), and the answer is the map written back out as strings.",
      "",
      "## Questions to ask first",
      "",
      "- How a dollar order is rounded when it does not divide evenly. This version rounds down; a real broker rounds in the firm's favour per side.",
      "- Whether symbols with nothing left are listed, and in what order the output goes.",
      "- Whether inputs can be invalid: a zero price, a starting inventory of a share or more.",
      "",
      "## Worth saying out loud",
      "",
      "- The modulo is the *always flatten* rule, not a trick: say why both sides reduce to it.",
      "- The follow-up asks for a log of every inventory change, and it has to be coded. Compute the exchange trade as `(after - raw) / 100` now, so the log is one line later.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string[][]} orders - [symbol, "B" | "S", quantity, price], numbers in hundredths
 * @param {string[][]} inventory - [symbol, quantity], each below one share
 * @returns {string[][]} [symbol, quantity] after the last order
 */
function fractionalInventory(orders, inventory) {
  // Your code here
  return inventory;
}
`,
      solutionCode: `${HELPERS}
function fractionalInventory(orders, inventory) {
  const held = new Map(inventory.map(([symbol, quantity]) => [symbol, Number(quantity)]));
  for (const [symbol, side, quantity, price] of orders) {
    const shares = orderShares(quantity, price);
    const before = held.get(symbol) || 0;
    const raw = side === "B" ? before - shares : before + shares;
    // Whole shares traded with the exchange move raw by a multiple of 100 into 0..99.
    held.set(symbol, ((raw % 100) + 100) % 100);
  }
  return [...held].map(([symbol, quantity]) => [symbol, String(quantity)]);
}
`,
      entry: "fractionalInventory",
      tests: [
        {
          name: "A buy filled from inventory",
          input: [[["AAPL", "B", "42", "100"]], [["AAPL", "99"]]],
          expected: [["AAPL", "57"]],
        },
        {
          name: "A dollar order converts at the price",
          input: [[["AAPL", "B", "$42", "100"]], [["AAPL", "50"]]],
          expected: [["AAPL", "8"]],
        },
        {
          name: "A buy larger than the inventory buys one share",
          input: [[["AAPL", "B", "50", "100"]], [["AAPL", "20"]]],
          expected: [["AAPL", "70"]],
        },
        {
          name: "Sells accumulate, then a whole share is sold",
          input: [
            [
              ["AAPL", "S", "75", "100"],
              ["AAPL", "S", "50", "100"],
            ],
            [["AAPL", "0"]],
          ],
          expected: [["AAPL", "25"]],
        },
        {
          name: "A new symbol starts at zero and is appended",
          input: [[["TSLA", "S", "30", "5000"]], [["AAPL", "10"]]],
          expected: [
            ["AAPL", "10"],
            ["TSLA", "30"],
          ],
        },
        {
          name: "A dollar order rounds down to a hundredth",
          input: [[["GOOG", "B", "$1000", "3000"]], [["GOOG", "40"]]],
          expected: [["GOOG", "7"]],
        },
        {
          name: "An order of several shares",
          input: [[["AAPL", "B", "250", "100"]], [["AAPL", "30"]]],
          expected: [["AAPL", "80"]],
        },
        {
          name: "A symbol left with nothing is listed as zero",
          input: [
            [
              ["AAPL", "B", "42", "100"],
              ["AAPL", "S", "200", "100"],
            ],
            [["AAPL", "42"]],
          ],
          expected: [["AAPL", "0"]],
        },
        {
          name: "Several symbols interleaved",
          input: [
            [
              ["AAPL", "B", "42", "100"],
              ["MSFT", "B", "$500", "2500"],
              ["AAPL", "S", "143", "100"],
              ["NVDA", "B", "1", "100"],
              ["MSFT", "S", "$100", "2500"],
            ],
            [
              ["AAPL", "99"],
              ["MSFT", "5"],
            ],
          ],
          expected: [
            ["AAPL", "0"],
            ["MSFT", "89"],
            ["NVDA", "99"],
          ],
        },
        {
          name: "No orders",
          input: [[], [["AAPL", "12"]]],
          expected: [["AAPL", "12"]],
        },
      ],
    },
  },
  {
    slug: "fractional-share-inventory-log",
    title: "Fractional Share Inventory II: The Trade Log",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "The follow-up that has to be coded: for every order, the inventory before and after and the whole shares bought from or sold to the exchange.",
    prompt: [
      "This is the follow-up to *Fractional Share Inventory*, and interviewers expect it to be coded, not described. The rules are the same; the output is a log.",
      "",
      "An order is `[symbol, side, quantity, price]`, and `inventory` is a list of `[symbol, quantity]` pairs, each below one share.",
      "",
      ...NUMBERS,
      "",
      ...FILLS,
      "",
      "Implement `inventoryLog(orders, inventory)` and return one entry per order, in order:",
      "",
      "```",
      "[symbol, before, after, exchange]",
      "```",
      "",
      "`before` and `after` are the firm's inventory of that symbol in hundredths, as numbers. `exchange` is the number of whole shares the firm traded with the exchange for this order: positive when it bought, negative when it sold, zero when the inventory was enough. A symbol that is not in the starting inventory starts at zero.",
      "",
      "```",
      'inventory [["AAPL", "20"]], order ["AAPL", "B", "50", "100"]  -> [["AAPL", 20, 70, 1]]',
      'inventory [["AAPL", "75"]], order ["AAPL", "S", "50", "100"]  -> [["AAPL", 75, 25, -1]]',
      "```",
      "",
      "A PracHub variant of the same follow-up adds a per-symbol threshold on how much the firm may buy; the log is the part every report mentions.",
    ].join("\n"),
    hints: [
      "Keep the unflattened value around: `raw = before - shares` for a buy and `before + shares` for a sell.",
      "`after` is `raw` reduced into 0 to 99, and the difference `after - raw` is exactly the hundredths that came from the exchange (or went to it, when negative).",
      "Divide that difference by 100 for whole shares. It is always an exact multiple, so there is nothing to round.",
    ],
    solution: [
      "## Approach",
      "",
      "Replay the orders exactly as in the first part, but keep three numbers per order: the inventory `before`, the raw value after applying the customer's side with no exchange trade, and `after`, the raw value reduced to a non-negative remainder of 100. The exchange supplied whatever turned `raw` into `after`, so the whole shares traded are `(after - raw) / 100`: positive on a buy that the inventory could not cover, negative on a sell that pushed the inventory to a share or more, and zero otherwise.",
      "",
      "## Worth saying out loud",
      "",
      "- Decide what a log line is for before choosing its fields. An audit needs the order, both inventory values and the hedge with the exchange, so that replaying the log reproduces the final state.",
      "- In production the log is an append-only table written in the same transaction as the inventory update, with an order id as the idempotency key; an in-memory list is the interview stand-in.",
      "- If the interviewer adds a threshold on purchases, the place to check it is right after `exchange` is known and before the inventory is written.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string[][]} orders - [symbol, "B" | "S", quantity, price], numbers in hundredths
 * @param {string[][]} inventory - [symbol, quantity], each below one share
 * @returns {Array<[string, number, number, number]>} [symbol, before, after, exchange] per order
 */
function inventoryLog(orders, inventory) {
  // Your code here
  return [];
}
`,
      solutionCode: `${HELPERS}
function inventoryLog(orders, inventory) {
  const held = new Map(inventory.map(([symbol, quantity]) => [symbol, Number(quantity)]));
  const log = [];
  for (const [symbol, side, quantity, price] of orders) {
    const shares = orderShares(quantity, price);
    const before = held.get(symbol) || 0;
    const raw = side === "B" ? before - shares : before + shares;
    const after = ((raw % 100) + 100) % 100;
    // What turned raw into after came from the exchange: > 0 bought, < 0 sold.
    log.push([symbol, before, after, (after - raw) / 100]);
    held.set(symbol, after);
  }
  return log;
}
`,
      entry: "inventoryLog",
      tests: [
        {
          name: "Inventory covers the buy",
          input: [[["AAPL", "B", "42", "100"]], [["AAPL", "99"]]],
          expected: [["AAPL", 99, 57, 0]],
        },
        {
          name: "One share bought from the exchange",
          input: [[["AAPL", "B", "50", "100"]], [["AAPL", "20"]]],
          expected: [["AAPL", 20, 70, 1]],
        },
        {
          name: "A sell that reaches a share sells it",
          input: [
            [
              ["AAPL", "S", "75", "100"],
              ["AAPL", "S", "50", "100"],
            ],
            [["AAPL", "0"]],
          ],
          expected: [
            ["AAPL", 0, 75, 0],
            ["AAPL", 75, 25, -1],
          ],
        },
        {
          name: "Several shares bought at once",
          input: [[["AAPL", "B", "250", "100"]], [["AAPL", "30"]]],
          expected: [["AAPL", 30, 80, 3]],
        },
        {
          name: "A dollar order on a symbol with no inventory",
          input: [[["TSLA", "B", "$1000", "3000"]], []],
          expected: [["TSLA", 0, 67, 1]],
        },
        {
          name: "Several symbols interleaved",
          input: [
            [
              ["AAPL", "B", "42", "100"],
              ["MSFT", "B", "$500", "2500"],
              ["AAPL", "S", "143", "100"],
              ["NVDA", "B", "1", "100"],
              ["MSFT", "S", "$100", "2500"],
            ],
            [
              ["AAPL", "99"],
              ["MSFT", "5"],
            ],
          ],
          expected: [
            ["AAPL", 99, 57, 0],
            ["MSFT", 5, 85, 1],
            ["AAPL", 57, 0, -2],
            ["NVDA", 0, 99, 1],
            ["MSFT", 85, 89, 0],
          ],
        },
        {
          name: "A dollar amount below a hundredth of a share",
          input: [[["BRK", "B", "$1", "50000"]], []],
          expected: [["BRK", 0, 0, 0]],
        },
        { name: "No orders", input: [[], [["AAPL", "12"]]], expected: [] },
      ],
    },
  },
];
