import type { Problem } from "./types";

// Robinhood bank, part D: two lower-frequency questions from PracHub's
// Robinhood list (read 9 Dec 2026) — flagging duplicate trade events inside
// a time window, and the candlestick classifier that has to be parsed
// straight from one string without floating point. Judged in JavaScript.

export const robinhoodProblemsD: Problem[] = [
  {
    slug: "duplicate-trade-events",
    title: "Flag Duplicate Trade Events in a Time Window",
    category: "algorithms",
    difficulty: "easy",
    companies: ["robinhood"],
    summary:
      "One pass over a time-ordered stream with a map from trade id to its last timestamp; the window is inclusive, and a flagged duplicate still counts as an earlier event.",
    prompt: [
      "A feed delivers trade events in time order, and some arrive more than once. Implement `findDuplicateTrades(events, window)`, where each event is `[tradeId, timestamp]` with the timestamp in seconds, and return one boolean per event.",
      "",
      "An event is a **duplicate** when an earlier event in the list has the same trade id and happened at most `window` seconds before it. The boundary is inclusive: a gap of exactly `window` seconds is a duplicate.",
      "",
      "- Every earlier event counts, including one that was itself flagged as a duplicate.",
      "- Two events with the same id and the same timestamp make the later one a duplicate.",
      "- Timestamps never decrease along the list.",
      "",
      "```",
      'events = [["a1", 10], ["b7", 12], ["a1", 15], ["c3", 20], ["b7", 22], ["a1", 25]]',
      "window = 10",
      "-> [false, false, true, false, true, true]",
      "```",
      "",
      "Up to 100,000 events; timestamps and `window` up to 10^9.",
    ].join("\n"),
    hints: [
      "Because timestamps never decrease, the closest earlier event with the same id is the most recent one. If that one is outside the window, every older one is too.",
      "So one number per trade id is enough: the timestamp of its last occurrence.",
      "Update the stored timestamp on every event, duplicate or not. That is what lets a chain of repeats each be compared with the one just before it.",
    ],
    solution: [
      "## Approach",
      "",
      "Walk the events once with a map from trade id to the timestamp of its most recent occurrence. An event is a duplicate when the map has its id and `timestamp - last <= window`. Then store the current timestamp for the id, whether or not the event was flagged. Time and space are O(n).",
      "",
      "The update on every event matters. With a window of 5 and the same id at 0, 5, 10 and 15, each event is five seconds after the one before it and all three repeats are duplicates, although the last is fifteen seconds after the first.",
      "",
      "## Worth saying out loud",
      "",
      "- Ask whether the boundary is inclusive and whether a duplicate refreshes the window. Both change the output and neither is obvious from the title.",
      "- On an unbounded stream the map grows for ever. Evict ids whose last timestamp is older than `now - window`, with a queue of (timestamp, id) in arrival order, or use a store with a TTL.",
      "- If events could arrive out of order, the last timestamp is no longer enough and each id needs its recent timestamps in a sorted structure.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {Array<[string, number]>} events - [tradeId, timestamp], timestamps non-decreasing
 * @param {number} window - seconds, inclusive
 * @returns {boolean[]} whether each event repeats an earlier one inside the window
 */
function findDuplicateTrades(events, window) {
  // Your code here
  return [];
}
`,
      solutionCode: `function findDuplicateTrades(events, window) {
  const last = new Map(); // trade id -> timestamp of its most recent event
  return events.map(([id, timestamp]) => {
    const duplicate = last.has(id) && timestamp - last.get(id) <= window;
    last.set(id, timestamp); // flagged or not, it is now the latest occurrence
    return duplicate;
  });
}
`,
      entry: "findDuplicateTrades",
      tests: [
        {
          name: "Prompt example, with a gap of exactly the window",
          input: [
            [
              ["a1", 10],
              ["b7", 12],
              ["a1", 15],
              ["c3", 20],
              ["b7", 22],
              ["a1", 25],
            ],
            10,
          ],
          expected: [false, false, true, false, true, true],
        },
        {
          name: "A long gap starts over",
          input: [
            [
              ["x", 1],
              ["x", 5],
              ["x", 20],
              ["y", 21],
              ["y", 25],
            ],
            4,
          ],
          expected: [false, true, false, false, true],
        },
        {
          name: "The same timestamp",
          input: [
            [
              ["x", 7],
              ["x", 7],
              ["x", 7],
            ],
            1,
          ],
          expected: [false, true, true],
        },
        {
          name: "A flagged duplicate still counts as the earlier event",
          input: [
            [
              ["x", 0],
              ["x", 5],
              ["x", 10],
              ["x", 15],
            ],
            5,
          ],
          expected: [false, true, true, true],
        },
        {
          name: "One second outside the window",
          input: [
            [
              ["x", 0],
              ["x", 6],
            ],
            5,
          ],
          expected: [false, false],
        },
        { name: "A single event", input: [[["only", 3]], 100], expected: [false] },
        {
          name: "Different ids at the same time",
          input: [
            [
              ["a", 3],
              ["b", 3],
              ["a", 3],
            ],
            1,
          ],
          expected: [false, false, true],
        },
        {
          name: "The largest window",
          input: [
            [
              ["a", 0],
              ["b", 500000000],
              ["a", 1000000000],
            ],
            1000000000,
          ],
          expected: [false, false, true],
        },
      ],
    },
  },
  {
    slug: "candlestick-classifier",
    title: "Candlestick Classifier From a String",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Parse `open,high,low,close` records out of one string in a single pass, validate each, and label it bullish, bearish, doji or invalid, comparing prices exactly without floats.",
    prompt: [
      "A candlestick summarises a trading period by four prices. You are given every candle in one string, records separated by `;` and the four fields of a record by `,`, in the order open, high, low, close:",
      "",
      "```",
      "o1,h1,l1,c1;o2,h2,l2,c2;...;oN,hN,lN,cN",
      "```",
      "",
      "Implement `classifyCandles(s)` and return a string with one character per record:",
      "",
      "- `B` (bullish) when close is greater than open, `S` (bearish) when close is less than open, `D` (doji) when they are equal;",
      "- `X` when the record is invalid.",
      "",
      "A record is **invalid** when it does not have exactly four fields, when a field is not a valid number, when high is below the larger of open and close, or when low is above the smaller of open and close.",
      "",
      "A **valid number** is an optional `+` or `-`, then digits with at most one decimal point, with at least one digit: `7`, `-3.5`, `+.5` and `10.` are valid. Spaces, exponents such as `1e2`, and an empty field are not.",
      "",
      "Empty segments are records too: `;;` contains an empty, invalid record, and a trailing `;` adds one last invalid record. Only the empty string has no records and returns `\"\"`.",
      "",
      "```",
      'classifyCandles("20,25,18,24;7,7.5,3,4;9,9,9,9")   -> "BSD"',
      'classifyCandles("2,4,1,4;2,x,1,2;6,7,5,3;9,10,,9") -> "BXXX"',
      "```",
      "",
      "There can be 200,000 records and a number can be 30 characters long, so prices must be compared **exactly**: `0.1000000000000000000001` is greater than `0.1`. The interview also asks for one pass over the string, O(1) extra space beyond the output, and no splitting of the input into arrays.",
    ].join("\n"),
    hints: [
      "Walk the string once, closing a field at every `,` or `;` and a record at every `;`. Treating the end of the string as one final `;` handles the last record and the trailing-separator rule together.",
      "Do not convert to floating point. Parse each number into a signed integer made of all its digits plus the count of digits after the decimal point.",
      "To compare `a / 10^p` with `b / 10^q`, compare `a * 10^q` with `b * 10^p`. With arbitrary-precision integers that is exact for any length.",
    ],
    solution: [
      "## Approach",
      "",
      "Scan the characters with a field start index, a list of the current record's parsed fields and a validity flag. A `,` or `;` ends a field: parse the characters since the field start, and mark the record invalid if the parse fails or a fifth field appears. A `;`, or the end of the string, also ends the record: emit `X` unless the record is valid with exactly four fields, in which case apply the price rules, then reset. Returning early for the empty string is the one special case.",
      "",
      "A number is parsed by hand: an optional sign, then digits and at most one point, rejecting anything else and requiring at least one digit. The result is the integer formed by all the digits, with the sign, and a scale, the number of digits after the point. Two numbers are compared by cross-multiplying with powers of ten, `a.n * 10^b.scale` against `b.n * 10^a.scale`, in arbitrary-precision integers. That makes `1.0` equal to `1`, `-0` equal to `0`, and thirty-digit prices compare correctly.",
      "",
      "The scan is O(L) in the length of the input. Only four parsed fields are alive at a time, so the extra space beyond the output is constant.",
      "",
      "## Worth saying out loud",
      "",
      "- State the grammar of a number before coding it, with the odd cases: `+.5`, `10.`, a lone `.` and a lone sign.",
      "- The reason for no floats is the same as in every Robinhood question: prices are money, and `0.1 + 0.2` is not `0.3`.",
      "- The page that lists this question does not say what a fifth field means; this version calls the record invalid. Ask.",
      "- A stricter reading of O(1) space compares digit by digit without building integers; mention it, and write the integer version first.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string} s - "o,h,l,c;o,h,l,c;..." candles
 * @returns {string} one of B, S, D or X per record
 */
function classifyCandles(s) {
  // Your code here
  return "";
}
`,
      solutionCode: `// The digits of s[from, to) as a signed BigInt plus the number of digits
// after the decimal point, or null when it is not a valid number.
function parseNumber(s, from, to) {
  let i = from;
  let negative = false;
  if (i < to && (s[i] === "+" || s[i] === "-")) {
    negative = s[i] === "-";
    i++;
  }
  let digits = "";
  let scale = 0;
  let seenPoint = false;
  for (; i < to; i++) {
    const ch = s[i];
    if (ch >= "0" && ch <= "9") {
      digits += ch;
      if (seenPoint) scale++;
    } else if (ch === "." && !seenPoint) {
      seenPoint = true;
    } else {
      return null;
    }
  }
  if (digits === "") return null;
  const n = BigInt(digits);
  return { n: negative ? -n : n, scale };
}

// Exact comparison of a.n / 10^a.scale with b.n / 10^b.scale.
function compare(a, b) {
  const x = a.n * 10n ** BigInt(b.scale);
  const y = b.n * 10n ** BigInt(a.scale);
  return x < y ? -1 : x > y ? 1 : 0;
}

function label([open, high, low, close]) {
  const direction = compare(close, open);
  const top = direction > 0 ? close : open;
  const bottom = direction > 0 ? open : close;
  if (compare(high, top) < 0 || compare(low, bottom) > 0) return "X";
  return direction > 0 ? "B" : direction < 0 ? "S" : "D";
}

function classifyCandles(s) {
  if (s.length === 0) return "";
  const out = [];
  let fields = [];
  let valid = true;
  let start = 0;
  for (let i = 0; i <= s.length; i++) {
    const ch = i < s.length ? s[i] : ";"; // the end of the string closes the last record
    if (ch !== "," && ch !== ";") continue;
    const value = parseNumber(s, start, i);
    if (value === null || fields.length === 4) valid = false;
    else fields.push(value);
    start = i + 1;
    if (ch === ";") {
      out.push(valid && fields.length === 4 ? label(fields) : "X");
      fields = [];
      valid = true;
    }
  }
  return out.join("");
}
`,
      entry: "classifyCandles",
      tests: [
        {
          name: "Bullish, bearish, doji",
          input: ["20,25,18,24;7,7.5,3,4;9,9,9,9"],
          expected: "BSD",
        },
        {
          name: "A bad field, a low above the close, a missing field",
          input: ["2,4,1,4;2,x,1,2;6,7,5,3;9,10,,9"],
          expected: "BXXX",
        },
        { name: "The empty string", input: [""], expected: "" },
        {
          name: "Empty records and a trailing separator",
          input: ["1,2,0,1;;3,4,2,4;"],
          expected: "DXBX",
        },
        { name: "A lone separator is two empty records", input: [";"], expected: "XX" },
        {
          name: "Signs, a leading point, a trailing point, trailing zeros",
          input: ["+.5,10.,-3.5,7;-1,-1,-2,-2;1.0,1.00,1,1.000"],
          expected: "BSD",
        },
        {
          name: "Things that are not numbers or not four fields",
          input: ["1e2,200,1,100; 1,2,0,1;1,2,0,1.2.3;.,1,0,1;+,1,0,1;--1,2,0,1;1,2,0;1,2,0,1,5"],
          expected: "XXXXXXXX",
        },
        {
          name: "High and low must enclose open and close",
          input: ["5,5,5,5;5,4.99,1,3;3,6,3.01,5;3,5,3,5;5,5,3,3"],
          expected: "DXXBS",
        },
        {
          name: "Differences that floating point cannot see",
          input: [
            "0.1000000000000000000001,0.2,0.1,0.1;9007199254740993,9007199254740993,9007199254740992,9007199254740992;0.30000000000000004,0.3,0.1,0.2",
          ],
          expected: "SSX",
        },
        { name: "Zero written four ways", input: ["-0,0,+0,0.00"], expected: "D" },
      ],
    },
  },
];
