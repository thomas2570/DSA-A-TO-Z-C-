# A→Z DSA — practice arena

A LeetCode-style practice site built from this C++ notebook. Published at
https://dsa-arena.sandboxes.club (FreePi Sites, update with the site folder `site/`).

## What is where

```
site/
  index.html          app shell (header, nav, mount point)
  css/app.css         theme, layout, editor chrome
  js/problems-1.js    22 array + string problems
  js/problems-2.js    17 matrix + recursion + math + STL problems
  js/problems-3.js    8 pointers/functions, conditionals and basic-math problems
  js/judge.js         test runner (worker, iframe fallback, local fallback)
  js/store.js         progress, streaks, drafts, cloud sync
  js/ui.js            syntax highlighting, toasts, code editor
  js/app.js           router + all views
  freepi.json         one collection: solves (public-guestbook)
tools/verify-bank.js  runs reference solutions against every test case
```

## Add a problem

Append one object to `site/js/problems-3.js` (or 1/2). The judge reads these fields:

```js
{
  id: 48, slug: "my-problem", title: "My Problem",
  difficulty: "easy",            // easy | medium | hard
  topics: ["Array"], xp: 30,
  fn: "solveIt",                 // the function name the judge calls
  statement: `<p>...</p>`,       // small HTML allowed
  examples: [{ in: "nums = [1,2]", out: "3", note: "optional" }],
  constraints: ["1 ≤ n ≤ 10⁵"],
  hints: ["first nudge", "second nudge"],
  starter: `function solveIt(nums) {\n  // ...\n}`,
  cpp: { file: "Array/main.cpp", code: `int solveIt(...) { ... }` }, // file may be null
  tests: [
    { args: [[1, 2]], expected: 3 },
    { args: [[5, 7], 2], expected: 6, float: true }  // float = compare with 1e-6
  ]
}
```

Then run `node tools/verify-bank.js` — it checks the tests against reference
solutions in the script, so a wrong expected value shows up before you publish.

## How grading works

- `Run` executes the first two tests, `Submit` runs them all.
- Local / non-sandboxed hosting: a Web Worker runs your code (infinite loops are killed).
- Inside the published sandbox `eval` is blocked by CSP, so the code runs in a
  hidden sandboxed `srcdoc` iframe instead; removing the iframe enforces the time limit.
- Answers are compared with `JSON.stringify` equality (or a 1e-6 tolerance for numbers).

## Progress

`localStorage` is blocked inside the sandboxed site frame, so progress is also
written to the site database (`solves` collection) tagged with an anonymous
device fingerprint and restored on load. Clearing site data or a different browser
starts a fresh sheet.

## Run it locally

```bash
python -m http.server 8123 --directory site
# then open http://localhost:8123
```
