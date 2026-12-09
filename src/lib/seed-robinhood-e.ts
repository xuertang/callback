import type { Problem } from "./types";

// Robinhood bank, part E: the two exercises PracHub lists together as
// "calendar layout and string packing" from an onsite (read 9 Dec 2026) —
// columns for a day-view calendar, and placing strings into three rows under
// two different rules. Judged in JavaScript.

export const robinhoodProblemsE: Problem[] = [
  {
    slug: "day-calendar-layout",
    title: "Day-View Calendar Layout",
    category: "algorithms",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Give every event of a day a column so that overlapping events sit side by side, and report how many columns its cluster of overlapping events needs.",
    prompt: [
      "A calendar's day view draws overlapping events side by side in columns. Each event is `[start, end]` in minutes since midnight, with `0 <= start < end <= 1440`. Implement `layoutEvents(events)` and return `[column, totalColumns]` for every event, in the order the events were given.",
      "",
      "- Two events **overlap** when they share more than an instant: `[60, 120]` and `[120, 180]` only touch and do not overlap.",
      "- Overlapping events must be in different columns.",
      "- An **overlap group** is a maximal set of events connected by overlaps, directly or through a chain of other events. `totalColumns` is the number of columns the event's group uses, which is the largest number of its events in progress at once.",
      "- To make the answer unique, assign columns greedily: take the events by start time, then by end time, then by input order, and give each the lowest-numbered column that is free at its start.",
      "",
      "```",
      "events = [[540, 600], [570, 630], [630, 660]]",
      "-> [[0, 2], [1, 2], [0, 1]]",
      "```",
      "",
      "The first two events overlap and share a group of two columns; the third starts as the second ends and is alone. Up to 200,000 events.",
    ].join("\n"),
    hints: [
      "Sort the events by start and sweep. A min-heap of the events in progress, keyed by end time, tells you which ones have finished by the time the next one starts.",
      "When an event finishes, its column becomes free. Keep the free columns in a second min-heap so the lowest one is taken first.",
      "A group is complete at the moment nothing is in progress when the next event starts. That is when you know its column count and can write it to every member.",
    ],
    solution: [
      "## Approach",
      "",
      "Sort the event indices by `(start, end, index)` and sweep through them with two min-heaps: the events in progress keyed by end time, each remembering its column, and the columns that have been freed. For each event, first pop every active event whose end is at or before the new start and return its column to the free heap. If nothing is left in progress, the previous group is closed: write its column count to all of its members and reset the columns. Then take the lowest free column, or open a new one, and push the event onto the active heap.",
      "",
      "Lowest-free assignment never opens a column while an older one is free, so the number of columns a group opens equals the largest number of its events in progress at once, which is the minimum possible. Sorting and the heap operations make it O(n log n).",
      "",
      "## Worth saying out loud",
      "",
      "- Half-open intervals: an event that ends at 10:00 does not collide with one that starts at 10:00. Popping on `end <= start` encodes that.",
      "- The column count belongs to the group, not to the instant: an event that only ever overlaps one other may still be drawn at a third of the width because its group peaks at three elsewhere.",
      "- A real calendar then widens events into free columns to their right. That is a second pass over each group and a good extension to offer.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {Array<[number, number]>} events - [start, end] in minutes since midnight
 * @returns {Array<[number, number]>} [column, totalColumns] per event, in input order
 */
function layoutEvents(events) {
  // Your code here
  return [];
}
`,
      solutionCode: `// A binary min-heap over arrays, compared element by element.
class MinHeap {
  constructor() {
    this.items = [];
  }
  get size() {
    return this.items.length;
  }
  peek() {
    return this.items[0];
  }
  static less(a, b) {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return a[i] < b[i];
    }
    return false;
  }
  push(item) {
    const items = this.items;
    items.push(item);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!MinHeap.less(items[i], items[parent])) break;
      [items[i], items[parent]] = [items[parent], items[i]];
      i = parent;
    }
  }
  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        let smallest = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (child < items.length && MinHeap.less(items[child], items[smallest])) smallest = child;
        }
        if (smallest === i) break;
        [items[i], items[smallest]] = [items[smallest], items[i]];
        i = smallest;
      }
    }
    return top;
  }
}

function layoutEvents(events) {
  const order = events
    .map((_, index) => index)
    .sort((a, b) => events[a][0] - events[b][0] || events[a][1] - events[b][1] || a - b);
  const result = new Array(events.length);
  let active = new MinHeap(); // [end, column] of events in progress
  let free = new MinHeap(); // [column] freed inside the current group
  let group = []; // indices of the current overlap group
  let columns = 0; // columns the current group has opened

  const closeGroup = () => {
    for (const index of group) result[index][1] = columns;
    group = [];
    columns = 0;
    free = new MinHeap();
  };

  for (const index of order) {
    const [start, end] = events[index];
    while (active.size > 0 && active.peek()[0] <= start) free.push([active.pop()[1]]);
    if (active.size === 0) closeGroup(); // nothing in progress: the group is complete
    const column = free.size > 0 ? free.pop()[0] : columns++;
    result[index] = [column, 0];
    group.push(index);
    active.push([end, column]);
  }
  closeGroup();
  return result;
}
`,
      entry: "layoutEvents",
      tests: [
        {
          name: "Prompt example",
          input: [
            [
              [540, 600],
              [570, 630],
              [630, 660],
            ],
          ],
          expected: [
            [0, 2],
            [1, 2],
            [0, 1],
          ],
        },
        {
          name: "Three at once, then one alone",
          input: [
            [
              [0, 45],
              [15, 60],
              [30, 75],
              [90, 120],
            ],
          ],
          expected: [
            [0, 3],
            [1, 3],
            [2, 3],
            [0, 1],
          ],
        },
        { name: "No events", input: [[]], expected: [] },
        {
          name: "Touching events do not overlap",
          input: [
            [
              [60, 120],
              [120, 180],
            ],
          ],
          expected: [
            [0, 1],
            [0, 1],
          ],
        },
        {
          name: "A freed column is reused inside the group",
          input: [
            [
              [0, 100],
              [10, 20],
              [30, 40],
              [35, 50],
            ],
          ],
          expected: [
            [0, 3],
            [1, 3],
            [1, 3],
            [2, 3],
          ],
        },
        {
          name: "Answers follow the input order",
          input: [
            [
              [200, 300],
              [0, 50],
              [250, 260],
              [40, 90],
            ],
          ],
          expected: [
            [0, 2],
            [0, 2],
            [1, 2],
            [1, 2],
          ],
        },
        {
          name: "Equal starts go by end, then by input order",
          input: [
            [
              [0, 60],
              [0, 30],
              [0, 60],
            ],
          ],
          expected: [
            [1, 3],
            [0, 3],
            [2, 3],
          ],
        },
        {
          name: "The lowest free column is taken first",
          input: [
            [
              [0, 10],
              [0, 10],
              [0, 30],
              [10, 20],
            ],
          ],
          expected: [
            [0, 3],
            [1, 3],
            [2, 3],
            [0, 3],
          ],
        },
        { name: "One event all day", input: [[[0, 1440]]], expected: [[0, 1]] },
      ],
    },
  },
  {
    slug: "three-row-string-packing",
    title: "Pack Strings Into Three Rows",
    category: "algorithms",
    difficulty: "easy",
    companies: ["robinhood"],
    summary:
      "Place strings in order into three rows of fixed width, once by first fit and once by most remaining space, and report the row of each string and the space left over.",
    prompt: [
      "There are exactly three rows, numbered 0 to 2, each `width` units wide. Strings are placed one at a time in the given order, and a string takes as many units as it has characters. Implement `packStrings(strings, width, strategy)`.",
      "",
      "- With the strategy `\"first-fit\"`, a string goes into the first row, scanning 0, 1, 2, that still has room for it.",
      "- With the strategy `\"most-space\"`, look only at the rows that have room for the string and choose the one with the most space remaining before the string is placed. On a tie, choose the lowest row number.",
      "",
      "If some string fits in no row, return `null`. Otherwise return `[rows, remaining]`: the row chosen for each string, and the space left in rows 0, 1 and 2 at the end.",
      "",
      "```",
      'packStrings(["abc", "d", "efgh", "ij", "k"], 5, "first-fit")',
      "-> [[0, 0, 1, 2, 0], [0, 1, 3]]",
      "",
      'packStrings(["aaa", "bb", "c", "dd", "e"], 5, "most-space")',
      "-> [[0, 1, 2, 2, 1], [2, 2, 2]]",
      "```",
      "",
      "The interview asks for the two rules as two parts, back to back with a calendar-layout question. Up to 200,000 strings; `width` up to 10^9.",
    ].join("\n"),
    hints: [
      "Keep an array of three remaining capacities and subtract as you place. Nothing else is state.",
      "For most-space, compare the capacities before subtracting, and replace the best row only on a strictly larger value: scanning rows 0 to 2 that way gives the lowest row on a tie for free.",
      "An empty string takes no space and fits in any row, including a row that is full. The rules already cover it; do not special-case it.",
    ],
    solution: [
      "## Approach",
      "",
      "Hold the three remaining capacities in an array. For each string, find its row. First fit scans rows 0 to 2 and stops at the first with `remaining >= length`. Most space scans all three, skips rows that are too small, and keeps the row whose remaining capacity is strictly larger than the best so far, which resolves ties to the lowest index. If no row qualifies, return `null` at once; otherwise record the row and subtract the length. Each string costs a constant three comparisons, so the whole thing is O(n).",
      "",
      "## Worth saying out loud",
      "",
      "- The two rules disagree on the same input: first fit packs tightly and leaves one row open for a long string, while most space spreads the load and can strand it. A test that shows the difference is worth writing in the interview.",
      "- Both are online heuristics. Deciding whether *any* placement exists is bin packing and NP-hard in general, so do not promise an optimal answer.",
      "- With R rows instead of three, most space wants a max-heap keyed by remaining capacity; first fit wants a segment tree over the rows that answers *leftmost row with at least this much room*.",
    ].join("\n"),
    judge: {
      starterCode: `/**
 * @param {string[]} strings
 * @param {number} width - the width of each of the three rows
 * @param {"first-fit" | "most-space"} strategy
 * @returns {[number[], number[]] | null} [row per string, space left per row], or null
 */
function packStrings(strings, width, strategy) {
  // Your code here
  return null;
}
`,
      solutionCode: `function packStrings(strings, width, strategy) {
  const remaining = [width, width, width];
  const rows = [];
  for (const s of strings) {
    let row = -1;
    for (let r = 0; r < 3; r++) {
      if (remaining[r] < s.length) continue; // only rows with room are candidates
      if (strategy === "first-fit") {
        row = r;
        break;
      }
      // most-space: strictly larger only, so a tie keeps the lower row
      if (row === -1 || remaining[r] > remaining[row]) row = r;
    }
    if (row === -1) return null;
    remaining[row] -= s.length;
    rows.push(row);
  }
  return [rows, remaining];
}
`,
      entry: "packStrings",
      tests: [
        {
          name: "First fit, prompt example",
          input: [["abc", "d", "efgh", "ij", "k"], 5, "first-fit"],
          expected: [
            [0, 0, 1, 2, 0],
            [0, 1, 3],
          ],
        },
        {
          name: "First fit runs out of room",
          input: [["xxx", "yyy", "zzz", "w"], 3, "first-fit"],
          expected: null,
        },
        {
          name: "Most space, prompt example",
          input: [["aaa", "bb", "c", "dd", "e"], 5, "most-space"],
          expected: [
            [0, 1, 2, 2, 1],
            [2, 2, 2],
          ],
        },
        {
          name: "Most space runs out of room",
          input: [["aaa", "bbb", "ccc", "d"], 3, "most-space"],
          expected: null,
        },
        {
          name: "First fit keeps a row open for the long string",
          input: [["aa", "aa", "aa", "aaaa"], 4, "first-fit"],
          expected: [
            [0, 0, 1, 2],
            [0, 2, 0],
          ],
        },
        {
          name: "Most space strands the same long string",
          input: [["aa", "aa", "aa", "aaaa"], 4, "most-space"],
          expected: null,
        },
        {
          name: "No strings",
          input: [[], 7, "first-fit"],
          expected: [[], [7, 7, 7]],
        },
        {
          name: "Empty strings fit rows of width zero",
          input: [["", ""], 0, "most-space"],
          expected: [
            [0, 0],
            [0, 0, 0],
          ],
        },
        { name: "Width zero and a real string", input: [["a"], 0, "first-fit"], expected: null },
        {
          name: "Most space ignores rows that are too small",
          input: [["aaaa", "b", "ccc"], 4, "most-space"],
          expected: [
            [0, 1, 2],
            [0, 3, 1],
          ],
        },
      ],
    },
  },
];
