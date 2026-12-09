import type { Problem } from "./types";

// Robinhood front-end screen (1Point3Acres, 3 Aug 2026): a rectangle with a
// chainable API in which afterDelay() holds back the calls that follow it.
// The report gives the shape of the question, not its exact methods; this
// version fixes moveTo and resize. Judged in JavaScript on a virtual clock.

export const robinhoodFrontendProblems: Problem[] = [
  {
    slug: "chainable-rectangle-after-delay",
    title: "Chainable Rectangle With afterDelay",
    category: "frontend",
    difficulty: "medium",
    companies: ["robinhood"],
    summary:
      "Every method returns the rectangle, calls take effect in order, and `afterDelay(ms)` postpones everything queued behind it: a promise queue inside a class.",
    prompt: [
      "Build a `Rectangle` whose methods chain and can be spaced out in time:",
      "",
      "```js",
      "const rect = new Rectangle(onChange);",
      "rect.moveTo(10, 20).afterDelay(100).resize(5, 6).afterDelay(50).moveTo(0, 0);",
      "```",
      "",
      "- `new Rectangle(onChange)` starts at `x = 0`, `y = 0`, `width = 0`, `height = 0`.",
      "- `moveTo(x, y)` sets the position and `resize(width, height)` sets the size. Each time one of them takes effect, call `onChange({ x, y, width, height })` with the rectangle's new state.",
      "- `afterDelay(ms)` changes nothing itself. It holds back every call made after it until `ms` milliseconds after the calls made before it have taken effect.",
      "- Every method returns the rectangle, so calls chain.",
      "",
      "Calls take effect one at a time, in the order they were made. That includes calls made later on the same rectangle, from another statement or another timer: they join the back of the same queue. In the example, `onChange` fires at once for `moveTo(10, 20)`, at 100 ms for `resize(5, 6)` and at 150 ms for `moveTo(0, 0)`.",
      "",
      "Use `setTimeout` for the waiting. The tests run on a virtual clock and record the time of every `onChange`; a call with no delay ahead of it must take effect without a timer, though a microtask is fine.",
    ].join("\n"),
    hints: [
      "Returning `this` from each method is the whole chaining mechanism. The work is deciding *when* each call's effect happens.",
      "Keep one promise that represents *everything queued so far has finished*. Each method replaces it with `queue.then(step)` and returns `this`.",
      "`afterDelay` is then a step that returns a promise resolved by `setTimeout`. Steps behind it wait because they are chained on it, including steps added after the chain statement has returned.",
    ],
    solution: [
      "## Approach",
      "",
      "The rectangle holds its state, the callback and a promise, `queue`, that settles when every call made so far has taken effect. A helper appends a step with `this.queue = this.queue.then(step)` and returns `this`. `moveTo` and `resize` append a step that updates the state and calls `onChange` with a copy. `afterDelay` appends a step that returns `new Promise((resolve) => setTimeout(resolve, ms))`; because a `then` callback that returns a promise makes the chain wait for it, everything appended later runs only after the timer.",
      "",
      "The queue lives on the instance, not in the chain expression, so a call made later lands behind whatever is still pending, and a delay added while another is running counts from the moment the queue reaches it.",
      "",
      "## The alternative without promises",
      "",
      "Track `readyAt`, the time at which the queue will be free. `afterDelay(ms)` sets `readyAt = Math.max(Date.now(), readyAt) + ms`; the other methods schedule their effect with `setTimeout(apply, readyAt - Date.now())`, or apply at once when nothing is pending. It works, but it leans on timers that share a deadline firing in the order they were created, and it gets awkward as soon as a step is itself asynchronous.",
      "",
      "## Worth saying out loud",
      "",
      "- Pass `onChange` a copy of the state. Handing out the internal object lets a caller mutate the rectangle from outside.",
      "- A step that throws would reject the queue and silently stop every later call; catch inside the helper if the interviewer asks about errors.",
      "- The usual extensions are `cancel()`, which needs the pending timer's id and a generation counter so queued steps can tell that they were cancelled, and awaiting completion, which is returning `this.queue` from a `done()` method.",
    ].join("\n"),
    judge: {
      starterCode: `class Rectangle {
  /** @param {(state: {x: number, y: number, width: number, height: number}) => void} onChange */
  constructor(onChange) {
    // Your code here
  }

  moveTo(x, y) {
    return this;
  }

  resize(width, height) {
    return this;
  }

  afterDelay(ms) {
    return this;
  }
}
`,
      solutionCode: `class Rectangle {
  constructor(onChange) {
    this.state = { x: 0, y: 0, width: 0, height: 0 };
    this.onChange = onChange;
    this.queue = Promise.resolve(); // settles when every call so far has taken effect
  }

  // Appends a step behind everything already queued.
  enqueue(step) {
    this.queue = this.queue.then(step);
    return this;
  }

  apply(patch) {
    return this.enqueue(() => {
      Object.assign(this.state, patch);
      this.onChange({ ...this.state });
    });
  }

  moveTo(x, y) {
    return this.apply({ x, y });
  }

  resize(width, height) {
    return this.apply({ width, height });
  }

  afterDelay(ms) {
    // A step that returns a promise makes every later step wait for it.
    return this.enqueue(() => new Promise((resolve) => setTimeout(resolve, ms)));
  }
}
`,
      entry: "__runRectangle",
      driverCode: `var __realSetTimeout = globalThis.setTimeout;

// Replays batches of [time, calls] on one rectangle against a virtual clock
// and returns [time, x, y, width, height] for every onChange.
async function __runRectangle(batches) {
  var timers = new Map();
  var now = 0;
  var nextId = 1;
  var saved = {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    now: Date.now,
  };
  globalThis.setTimeout = function (fn, delay) {
    var rest = Array.prototype.slice.call(arguments, 2);
    var id = nextId++;
    timers.set(id, { due: now + Math.max(0, Number(delay) || 0), fn: fn, rest: rest });
    return id;
  };
  globalThis.clearTimeout = function (id) {
    timers.delete(id);
  };
  Date.now = function () {
    return now;
  };
  // A real macrotask lets every pending microtask run first.
  var settle = function () {
    return new Promise(function (resolve) {
      __realSetTimeout(resolve, 0);
    });
  };

  var log = [];
  var rect = new Rectangle(function (state) {
    log.push([now, state.x, state.y, state.width, state.height]);
  });

  async function advanceTo(target) {
    for (var fired = 0; fired < 10000; fired++) {
      await settle();
      var bestId = null;
      var bestDue = Infinity;
      timers.forEach(function (timer, id) {
        if (timer.due <= target && timer.due < bestDue) {
          bestDue = timer.due;
          bestId = id;
        }
      });
      if (bestId === null) break;
      var next = timers.get(bestId);
      timers.delete(bestId);
      now = next.due;
      next.fn.apply(null, next.rest);
    }
    if (target !== Infinity) now = target;
  }

  try {
    for (var i = 0; i < batches.length; i++) {
      await advanceTo(batches[i][0]);
      var calls = batches[i][1];
      for (var j = 0; j < calls.length; j++) {
        var returned = rect[calls[j][0]].apply(rect, calls[j].slice(1));
        if (returned !== rect) {
          throw new Error(calls[j][0] + "() must return the rectangle");
        }
      }
    }
    await advanceTo(Infinity);
    return log;
  } finally {
    globalThis.setTimeout = saved.setTimeout;
    globalThis.clearTimeout = saved.clearTimeout;
    Date.now = saved.now;
  }
}
`,
      tests: [
        {
          name: "No delay: both calls take effect at once",
          input: [
            [
              [
                0,
                [
                  ["moveTo", 10, 20],
                  ["resize", 5, 6],
                ],
              ],
            ],
          ],
          expected: [
            [0, 10, 20, 0, 0],
            [0, 10, 20, 5, 6],
          ],
        },
        {
          name: "A delay between two calls",
          input: [
            [
              [
                0,
                [
                  ["moveTo", 1, 2],
                  ["afterDelay", 100],
                  ["resize", 3, 4],
                ],
              ],
            ],
          ],
          expected: [
            [0, 1, 2, 0, 0],
            [100, 1, 2, 3, 4],
          ],
        },
        {
          name: "Prompt example",
          input: [
            [
              [
                0,
                [
                  ["moveTo", 10, 20],
                  ["afterDelay", 100],
                  ["resize", 5, 6],
                  ["afterDelay", 50],
                  ["moveTo", 0, 0],
                ],
              ],
            ],
          ],
          expected: [
            [0, 10, 20, 0, 0],
            [100, 10, 20, 5, 6],
            [150, 0, 0, 5, 6],
          ],
        },
        {
          name: "A leading delay, and two calls after the same delay",
          input: [
            [
              [
                0,
                [
                  ["afterDelay", 50],
                  ["moveTo", 1, 1],
                  ["afterDelay", 25],
                  ["moveTo", 2, 2],
                  ["resize", 9, 9],
                ],
              ],
            ],
          ],
          expected: [
            [50, 1, 1, 0, 0],
            [75, 2, 2, 0, 0],
            [75, 2, 2, 9, 9],
          ],
        },
        {
          name: "Consecutive delays add up",
          input: [
            [
              [
                0,
                [
                  ["afterDelay", 30],
                  ["afterDelay", 70],
                  ["resize", 1, 1],
                ],
              ],
            ],
          ],
          expected: [[100, 0, 0, 1, 1]],
        },
        {
          name: "A later call joins the back of the queue",
          input: [
            [
              [
                0,
                [
                  ["afterDelay", 100],
                  ["moveTo", 5, 5],
                ],
              ],
              [40, [["resize", 2, 2]]],
            ],
          ],
          expected: [
            [100, 5, 5, 0, 0],
            [100, 5, 5, 2, 2],
          ],
        },
        {
          name: "A later delay counts from when the queue reaches it",
          input: [
            [
              [
                0,
                [
                  ["afterDelay", 100],
                  ["moveTo", 1, 1],
                ],
              ],
              [
                40,
                [
                  ["afterDelay", 30],
                  ["moveTo", 2, 2],
                ],
              ],
            ],
          ],
          expected: [
            [100, 1, 1, 0, 0],
            [130, 2, 2, 0, 0],
          ],
        },
        {
          name: "Calls on an idle rectangle start from the current time",
          input: [
            [
              [
                0,
                [
                  ["moveTo", 1, 1],
                  ["afterDelay", 10],
                  ["moveTo", 2, 2],
                ],
              ],
              [
                500,
                [
                  ["afterDelay", 20],
                  ["resize", 4, 4],
                ],
              ],
            ],
          ],
          expected: [
            [0, 1, 1, 0, 0],
            [10, 2, 2, 0, 0],
            [520, 2, 2, 4, 4],
          ],
        },
        {
          name: "A delay of zero",
          input: [
            [
              [
                0,
                [
                  ["afterDelay", 0],
                  ["moveTo", 3, 3],
                ],
              ],
            ],
          ],
          expected: [[0, 3, 3, 0, 0]],
        },
        { name: "No calls", input: [[]], expected: [] },
      ],
    },
  },
];
