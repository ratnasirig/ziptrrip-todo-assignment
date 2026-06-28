# Challenge 1 — Answers

> Note on Q1: the prompt shows the pattern explicitly for rows 1–4 (`1`, `21`, `321`, `4321`),
> then describes the last row as `nnnnn (n times)`. Those two descriptions don't quite agree —
> if row 4 is `4321` (4 digits, descending), the general row `i` should be `i, i-1, ... 1`, not
> `n` repeated `n` times. I've implemented it to match the explicit rows shown (descending count),
> since that's the concrete example given. Happy to adjust if a literal "repeat n, n times" pattern
> was intended instead.

---

## Question 1 — Number pattern

For input `n`, print rows `1..n`, where row `i` contains the digits `i, i-1, ..., 1` with no separators.

```js
// Approach A: nested loops (most explicit / classic interview style)
function printPatternLoops(n) {
  for (let i = 1; i <= n; i++) {
    let row = "";
    for (let j = i; j >= 1; j--) {
      row += j;
    }
    console.log(row);
  }
}

// Approach B: build each row with Array.from + map + join (no inner loop)
function printPatternFunctional(n) {
  for (let i = 1; i <= n; i++) {
    const row = Array.from({ length: i }, (_, idx) => i - idx).join("");
    console.log(row);
  }
}

// Approach C: recursive row printer (no loops at all)
function printPatternRecursive(n, row = 1) {
  if (row > n) return;
  const buildRow = (count, acc = "") => (count === 0 ? acc : buildRow(count - 1, acc + count));
  console.log(buildRow(row));
  printPatternRecursive(n, row + 1);
}

// Approach D: one-liner using Array.from for both rows and columns
function printPatternOneLiner(n) {
  Array.from({ length: n }, (_, i) =>
    console.log(Array.from({ length: i + 1 }, (_, j) => i + 1 - j).join(""))
  );
}

// --- quick check ---
printPatternLoops(4);
// 1
// 21
// 321
// 4321
```

---

## Question 2 — Reverse a string

Input: `"Bhaskara"` → Output: `"araksahB"`

```js
// Approach A: built-in split/reverse/join (most common)
function reverseStringBuiltIn(str) {
  return str.split("").reverse().join("");
}

// Approach B: manual loop, building the result back to front
function reverseStringLoop(str) {
  let result = "";
  for (let i = str.length - 1; i >= 0; i--) {
    result += str[i];
  }
  return result;
}

// Approach C: recursion
function reverseStringRecursive(str) {
  if (str.length <= 1) return str;
  return reverseStringRecursive(str.slice(1)) + str[0];
}

// Approach D: reduce
function reverseStringReduce(str) {
  return str.split("").reduce((acc, char) => char + acc, "");
}

// Approach E: spread into an array first (handles unicode/emoji more safely than split(""))
function reverseStringSpread(str) {
  return [...str].reverse().join("");
}

// --- quick check ---
console.log(reverseStringBuiltIn("Bhaskara")); // "araksahB"
```

---

## Question 3 — Remove duplicates, preserve first-seen order

Input: `[1, 2, 3, 6, 4, 3, 7, 4, 2, 6, 8, 2, 5, 9, 0, 1]`
Output: `[1, 2, 3, 6, 4, 7, 8, 5, 9, 0]`

```js
// Approach A: Set (cleanest — Set preserves insertion order in JS)
function uniqueWithSet(arr) {
  return [...new Set(arr)];
}

// Approach B: filter + indexOf (keep value only at its first index)
function uniqueWithFilter(arr) {
  return arr.filter((value, index) => arr.indexOf(value) === index);
}

// Approach C: reduce + includes
function uniqueWithReduce(arr) {
  return arr.reduce((acc, value) => (acc.includes(value) ? acc : [...acc, value]), []);
}

// Approach D: manual loop + lookup object/Map (most performant for large arrays —
// avoids O(n) includes()/indexOf() checks inside a loop)
function uniqueWithMap(arr) {
  const seen = new Map();
  const result = [];
  for (const value of arr) {
    if (!seen.has(value)) {
      seen.set(value, true);
      result.push(value);
    }
  }
  return result;
}

// --- quick check ---
const input = [1, 2, 3, 6, 4, 3, 7, 4, 2, 6, 8, 2, 5, 9, 0, 1];
console.log(uniqueWithSet(input)); // [1, 2, 3, 6, 4, 7, 8, 5, 9, 0]
```

---

## Question 4 — CSS selectors

Reference HTML (line numbers as given):

```html
01 <div id="container">
02   <div class="box"></div>
03
04   <div class="box2"></div>
05   <div>
06     <div class="box"></div>
07   </div>
08 </div>
09
10 <div class="box"></div>
```

### `.box`
- **Selects:** lines 2, 6, 10
- **Why it selects them:** `.box` matches any element whose `class` attribute contains the exact token `box`, anywhere in the document, regardless of nesting.
- **Why it skips others:** Line 4's class is `box2` — a different token, not `box` with extra characters, so the class-name match fails. Line 1 has an `id`, not a class. Line 5 has no class attribute at all.

### `div .box`
- **Selects:** lines 2, 6
- **Why it selects them:** This is a *descendant* selector (space = "anywhere inside"). Both line 2 and line 6 have class `box` **and** sit inside at least one `<div>` ancestor (line 2's parent is the `#container` div on line 1; line 6's ancestors are the `<div>` on line 5 and `#container`).
- **Why it skips line 10:** Line 10's `<div class="box">` is a top-level element — based on the indentation it is *not* nested inside any other `<div>`. With no `div` ancestor, the descendant condition isn't satisfied, so it's excluded even though it has the `box` class.

### `div.box`
- **Selects:** lines 2, 6, 10
- **Why it selects them:** No space here — `div.box` is a single *compound* selector meaning "an element that is simultaneously a `div` AND has class `box`." All three matched elements are literally written as `<div class="box">`, satisfying both conditions at once, independent of position in the tree.
- **Why it skips others:** Line 4 is a `div` but its class is `box2`, not `box`. Line 5 is a `div` but has no class.

### `[class]`
- **Selects:** lines 2, 4, 6, 10
- **Why it selects them:** `[class]` is an attribute-presence selector — it matches *any* element that has a `class` attribute at all, no matter what value it holds.
- **Why it skips others:** Line 1 has an `id` attribute, not `class`. Line 5 has neither attribute.

### `#container .box`
- **Selects:** lines 2, 6
- **Why it selects them:** `#container` uniquely identifies the line-1 `<div>`. The descendant combinator then matches any `.box` element nested anywhere inside it — line 2 (direct child) and line 6 (nested two levels deep, via the wrapper `<div>` on line 5) both qualify.
- **Why it skips line 10:** Line 10 sits *outside* and after `#container` closes (line 8) — it's a sibling of `#container` at the document root, not a descendant of it, so it's excluded regardless of having the right class.

### `#container > .box`
- **Selects:** line 2 only
- **Why it selects it:** `>` is the *direct child* combinator — it only matches elements that are immediate children of `#container`, not deeper descendants. Line 2 is an immediate child of the line-1 div.
- **Why it skips others:** Line 6 has class `box`, but its direct parent is the `<div>` on line 5, not `#container` itself — it's a grandchild, not a child, so the direct-child rule excludes it. Line 10 is excluded for the same reason as above (not inside `#container` at all).

---

## Question 5 — Flex layout: fixed left, fixed right, expanding middle

HTML reference:
```html
<div id="container">
  <div class="left fixed box"></div>
  <div class="middle expanding box"></div>
  <div class="right fixed box"></div>
</div>
```

### Approach A — Flexbox (recommended; most common in real codebases)
```css
#container {
  display: flex;
  width: 100%;          /* container can resize freely */
  gap: 0;                /* boxes sit flush; use a value here if you want spacing */
}

.fixed {
  flex: 0 0 100px;       /* grow:0, shrink:0, basis:100px — never resizes */
  width: 100px;
  overflow: hidden;       /* prevents inner content from overflowing into neighbors */
}

.expanding {
  flex: 1 1 auto;         /* grows/shrinks to fill whatever space is left */
  min-width: 0;           /* IMPORTANT: without this, flex children refuse to shrink
                              below their content's natural width and can overflow,
                              causing visual overlap when the container gets narrow */
  overflow: hidden;
}

.left  { order: 1; }
.middle{ order: 2; }
.right { order: 3; }
```

### Approach B — CSS Grid (equally valid, arguably cleaner for exactly 3 fixed columns)
```css
#container {
  display: grid;
  grid-template-columns: 100px 1fr 100px; /* left, middle, right */
  width: 100%;
}

.box { overflow: hidden; } /* keep content from spilling into the next column */
```

### Approach C — Classic float-based (older technique, included for completeness)
```css
#container {
  width: 100%;
  overflow: hidden; /* contains the floats */
}

.left.fixed  { float: left;  width: 100px; }
.right.fixed { float: right; width: 100px; }

.middle.expanding {
  /* no float — sits in normal flow, but margins reserve space for the floated boxes */
  margin-left: 100px;
  margin-right: 100px;
  overflow: hidden; /* establishes a new block formatting context so this box
                        doesn't wrap *under* the floats, and clips overflow text */
}
```

**Why each requirement is satisfied (Approach A, the recommended one):**
1. *Horizontal layout* → `display: flex` on the container, default `flex-direction: row`.
2. *Left box fixed 100px, left-aligned* → `flex: 0 0 100px` + natural source order keeps it first/left.
3. *Right box fixed 100px, right-aligned* → same fixed sizing, placed last in source order (flex items lay out left→right by default, so the last item ends up against the right edge as long as the middle box consumes all remaining space).
4. *Middle expands to fill remaining width as container resizes* → `flex: 1 1 auto` with `min-width: 0` recalculates automatically on every resize, no JS or media queries needed.
5. *No overlap* → fixed items never grow/shrink (`flex: 0 0 …`), and `overflow: hidden` on each box clips any content that would otherwise spill past its box's boundary.
