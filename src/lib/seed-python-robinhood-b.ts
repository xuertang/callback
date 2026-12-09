import type { JudgeLanguage } from "./types";

// Python judges for the Robinhood bank, part two: the stream, parsing and
// layout problems (seed-robinhood-d.ts and -e.ts). Keyed by slug and merged
// into judge.python by the seed script like seed-python.ts.

export const robinhoodPythonJudgesB: Record<string, JudgeLanguage> = {
  "duplicate-trade-events": {
    entry: "find_duplicate_trades",
    starterCode: `def find_duplicate_trades(events, window):
    """events are [trade_id, timestamp] with timestamps non-decreasing.
    Return, per event, whether it repeats an earlier one inside the window."""
    # Your code here
    return []
`,
    solutionCode: `def find_duplicate_trades(events, window):
    last = {}  # trade id -> timestamp of its most recent event
    flags = []
    for trade_id, timestamp in events:
        flags.append(trade_id in last and timestamp - last[trade_id] <= window)
        last[trade_id] = timestamp  # flagged or not, it is now the latest occurrence
    return flags
`,
  },
  "candlestick-classifier": {
    entry: "classify_candles",
    starterCode: `def classify_candles(s):
    """s is "o,h,l,c;o,h,l,c;...". Return one of B, S, D or X per record."""
    # Your code here
    return ""
`,
    solutionCode: `def parse_number(s, start, end):
    """The digits of s[start:end] as a signed int plus the number of digits
    after the decimal point, or None when it is not a valid number."""
    i = start
    negative = False
    if i < end and s[i] in "+-":
        negative = s[i] == "-"
        i += 1
    digits = []
    scale = 0
    seen_point = False
    while i < end:
        ch = s[i]
        if "0" <= ch <= "9":
            digits.append(ch)
            if seen_point:
                scale += 1
        elif ch == "." and not seen_point:
            seen_point = True
        else:
            return None
        i += 1
    if not digits:
        return None
    n = int("".join(digits))
    return (-n if negative else n, scale)


def compare(a, b):
    """Exact comparison of a[0] / 10**a[1] with b[0] / 10**b[1]."""
    x = a[0] * 10 ** b[1]
    y = b[0] * 10 ** a[1]
    return (x > y) - (x < y)


def label(fields):
    open_, high, low, close = fields
    direction = compare(close, open_)
    top = close if direction > 0 else open_
    bottom = open_ if direction > 0 else close
    if compare(high, top) < 0 or compare(low, bottom) > 0:
        return "X"
    return "B" if direction > 0 else "S" if direction < 0 else "D"


def classify_candles(s):
    if not s:
        return ""
    out = []
    fields = []
    valid = True
    start = 0
    for i in range(len(s) + 1):
        ch = s[i] if i < len(s) else ";"  # the end of the string closes the last record
        if ch != "," and ch != ";":
            continue
        value = parse_number(s, start, i)
        if value is None or len(fields) == 4:
            valid = False
        else:
            fields.append(value)
        start = i + 1
        if ch == ";":
            out.append(label(fields) if valid and len(fields) == 4 else "X")
            fields = []
            valid = True
    return "".join(out)
`,
  },
  "day-calendar-layout": {
    entry: "layout_events",
    starterCode: `def layout_events(events):
    """events are [start, end] in minutes since midnight.
    Return [column, total_columns] per event, in input order."""
    # Your code here
    return []
`,
    solutionCode: `import heapq


def layout_events(events):
    order = sorted(range(len(events)), key=lambda i: (events[i][0], events[i][1], i))
    result = [None] * len(events)
    active = []  # (end, column) of events in progress
    free = []  # columns freed inside the current group
    group = []  # indices of the current overlap group
    columns = 0  # columns the current group has opened

    def close_group():
        for index in group:
            result[index][1] = columns

    for index in order:
        start, end = events[index]
        while active and active[0][0] <= start:
            heapq.heappush(free, heapq.heappop(active)[1])
        if not active:  # nothing in progress: the group is complete
            close_group()
            group, free, columns = [], [], 0
        if free:
            column = heapq.heappop(free)
        else:
            column = columns
            columns += 1
        result[index] = [column, 0]
        group.append(index)
        heapq.heappush(active, (end, column))
    close_group()
    return result
`,
  },
  "three-row-string-packing": {
    entry: "pack_strings",
    starterCode: `def pack_strings(strings, width, strategy):
    """strategy is "first-fit" or "most-space". Return
    [row per string, space left per row], or None when a string fits nowhere."""
    # Your code here
    return None
`,
    solutionCode: `def pack_strings(strings, width, strategy):
    remaining = [width, width, width]
    rows = []
    for s in strings:
        row = -1
        for r in range(3):
            if remaining[r] < len(s):  # only rows with room are candidates
                continue
            if strategy == "first-fit":
                row = r
                break
            # most-space: strictly larger only, so a tie keeps the lower row
            if row == -1 or remaining[r] > remaining[row]:
                row = r
        if row == -1:
            return None
        remaining[row] -= len(s)
        rows.append(row)
    return [rows, remaining]
`,
  },
};
