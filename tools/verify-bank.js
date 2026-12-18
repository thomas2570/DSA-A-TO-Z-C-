/* Dev check: run reference solutions against every test in the bank. */
const fs = require("fs");
const vm = require("vm");

const sandbox = { window: {} };
sandbox.window.PROBLEMS = [];
vm.createContext(sandbox);
for (const f of ["site/js/problems-1.js", "site/js/problems-2.js", "site/js/problems-3.js"]) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
}
const P = sandbox.window.PROBLEMS;

const S = {
  twoSum: (n, t) => { const m = new Map(); for (let i = 0; i < n.length; i++) { if (m.has(t - n[i])) return [m.get(t - n[i]), i]; m.set(n[i], i); } },
  maxProfit: p => { let b = 0, lo = Infinity; for (const x of p) { lo = Math.min(lo, x); b = Math.max(b, x - lo); } return b; },
  maxSubArray: n => { let best = n[0], cur = n[0]; for (let i = 1; i < n.length; i++) { cur = Math.max(n[i], cur + n[i]); best = Math.max(best, cur); } return best; },
  reverseArray: n => { const a = n.slice(), i = 0, j = a.length - 1; for (let l = 0, r = a.length - 1; l < r; l++, r--) { [a[l], a[r]] = [a[r], a[l]]; } return a; },
  largestAndSmallest: n => [Math.min(...n), Math.max(...n)],
  binarySearch: (a, t) => { let s = 0, e = a.length - 1; while (s <= e) { const m = s + ((e - s) >> 1); if (a[m] === t) return m; a[m] < t ? s = m + 1 : e = m - 1; } return -1; },
  moveZeroes: n => { const a = n.slice(); let w = 0; for (let i = 0; i < a.length; i++) if (a[i] !== 0) a[w++] = a[i]; while (w < a.length) a[w++] = 0; return a; },
  productExceptSelf: n => { const o = new Array(n.length).fill(1); let p = 1; for (let i = 0; i < n.length; i++) { o[i] = p; p *= n[i]; } p = 1; for (let i = n.length - 1; i >= 0; i--) { o[i] *= p; p *= n[i]; } return o; },
  containsDuplicate: n => new Set(n).size !== n.length,
  rotate: (n, k) => { const a = n.slice(), r = k % a.length; return a.slice(a.length - r).concat(a.slice(0, a.length - r)); },
  bubbleSort: n => { const a = n.slice(); for (let i = 0; i < a.length - 1; i++) for (let j = 0; j < a.length - i - 1; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]; return a; },
  majorityElement: n => { let c = n[0], k = 0; for (const x of n) { if (k === 0) c = x; k += x === c ? 1 : -1; } return c; },
  subarraySum: (n, k) => { const m = new Map([[0, 1]]); let s = 0, t = 0; for (const x of n) { s += x; t += m.get(s - k) || 0; m.set(s, (m.get(s) || 0) + 1); } return t; },
  secondLargest: n => { let f = -Infinity, s = -Infinity; for (const x of n) { if (x > f) { s = f; f = x; } else if (x < f && x > s) s = x; } return s === -Infinity ? -1 : s; },
  isPalindrome: s => { const c = s.toLowerCase().replace(/[^a-z0-9]/g, ""); for (let i = 0, j = c.length - 1; i < j; i++, j--) if (c[i] !== c[j]) return false; return true; },
  isAnagram: (s, t) => { if (s.length !== t.length) return false; const c = {}; for (const ch of s) c[ch] = (c[ch] || 0) + 1; for (const ch of t) { if (!c[ch]) return false; c[ch]--; } return true; },
  toUpperCase: w => { let o = ""; for (const ch of w) o += ch >= "a" && ch <= "z" ? String.fromCharCode(ch.charCodeAt(0) - 32) : ch; return o; },
  reverseString: s => s.split("").reverse().join(""),
  firstUniqChar: s => { const c = {}; for (const ch of s) c[ch] = (c[ch] || 0) + 1; for (let i = 0; i < s.length; i++) if (c[s[i]] === 1) return i; return -1; },
  longestCommonPrefix: a => { let p = a[0]; for (let i = 1; i < a.length; i++) { let j = 0; while (j < p.length && j < a[i].length && p[j] === a[i][j]) j++; p = p.slice(0, j); if (!p) break; } return p; },
  lengthOfLongestSubstring: s => { const last = new Map(); let l = 0, b = 0; for (let r = 0; r < s.length; r++) { if (last.has(s[r]) && last.get(s[r]) >= l) l = last.get(s[r]) + 1; last.set(s[r], r); b = Math.max(b, r - l + 1); } return b; },
  countChars: s => { let v = 0, c = 0; for (let ch of s.toLowerCase()) { if (ch >= "a" && ch <= "z") "aeiou".includes(ch) ? v++ : c++; } return [v, c]; },
  spiralOrder: m => { const o = []; let sr = 0, sc = 0, er = m.length - 1, ec = m[0].length - 1; while (sr <= er && sc <= ec) { for (let j = sc; j <= ec; j++) o.push(m[sr][j]); for (let i = sr + 1; i <= er; i++) o.push(m[i][ec]); for (let j = ec - 1; j >= sc; j--) { if (sr === er) break; o.push(m[er][j]); } for (let i = er - 1; i > sr; i--) { if (sc === ec) break; o.push(m[i][sc]); } sr++; sc++; er--; ec--; } return o; },
  diagonalSum: m => { let s = 0; for (let i = 0; i < m.length; i++) { s += m[i][i]; if (i !== m.length - 1 - i) s += m[i][m.length - 1 - i]; } return s; },
  searchMatrix: (m, t) => { let i = 0, j = m[0].length - 1; while (i < m.length && j >= 0) { if (m[i][j] === t) return true; m[i][j] > t ? j-- : i++; } return false; },
  transpose: m => m[0].map((_, c) => m.map(r => r[c])),
  factorial: n => n <= 1 ? 1 : n * S.factorial(n - 1),
  fib: n => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; },
  sumFirstN: n => n === 0 ? 0 : n + S.sumFirstN(n - 1),
  myPow: (x, n) => { let r = 1; if (n < 0) { x = 1 / x; n = -n; } while (n > 0) { if (n & 1) r *= x; x *= x; n = Math.floor(n / 2); } return r; },
  isPrime: n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; },
  nCr: (n, r) => S.factorial(n) / (S.factorial(r) * S.factorial(n - r)),
  binToDec: b => { let d = 0, p = 1; while (b > 0) { d += (b % 10) * p; p *= 2; b = Math.floor(b / 10); } return d; },
  decToBin: n => n === 0 ? "0" : n.toString(2),
  isValid: s => { const st = [], m = { ")": "(", "]": "[", "}": "{" }; for (const c of s) { if ("([{".includes(c)) st.push(c); else if (st.pop() !== m[c]) return false; } return !st.length; },
  findKthLargest: (n, k) => n.slice().sort((a, b) => b - a)[k - 1],
  triangle: n => Array.from({ length: n }, (_, i) => "*".repeat(i + 1)),
  trap: h => { let l = 0, r = h.length - 1, lm = 0, rm = 0, w = 0; while (l < r) { if (h[l] < h[r]) { lm = Math.max(lm, h[l]); w += lm - h[l++]; } else { rm = Math.max(rm, h[r]); w += rm - h[r--]; } } return w; },
  swapPair: (a, b) => [b, a],
  countDigits: n => String(Math.abs(n)).length,
  reverseNumber: n => { const v = Number(String(Math.abs(n)).split("").reverse().join("")); return n < 0 ? -v : v; },
  sumDigits: n => String(Math.abs(n)).split("").reduce((t, c) => t + Number(c), 0),
  grade: m => m < 0 || m > 100 ? "Invalid" : m < 25 ? "F" : m <= 44 ? "E" : m <= 49 ? "D" : m <= 59 ? "C" : m <= 79 ? "B" : "A",
  eligibility: a => a < 18 ? "not eligible" : a <= 54 ? "eligible" : a <= 57 ? "eligible, retirement soon" : "retirement time",
  linearSearch: (a, t) => a.indexOf(t),
  add: (a, b) => (typeof a === "number" && typeof b === "number") ? a + b : String(a) + String(b),
  findMedianSortedArrays: (a, b) => { const m = a.concat(b).sort((x, y) => x - y); const n = m.length; return n % 2 ? m[(n - 1) / 2] : (m[n / 2 - 1] + m[n / 2]) / 2; }
};

let fails = 0, count = 0;
for (const p of P) {
  const fn = S[p.fn];
  if (!fn) { console.log("NO REFERENCE for " + p.slug + " (" + p.fn + ")"); fails++; continue; }
  p.tests.forEach((t, i) => {
    count++;
    let got, ok;
    try {
      const args = JSON.parse(JSON.stringify(t.args));
      got = fn.apply(null, args);
      ok = t.float
        ? Math.abs(got - t.expected) <= 1e-6
        : JSON.stringify(got) === JSON.stringify(t.expected);
    } catch (e) { ok = false; got = "THREW " + e.message; }
    if (!ok) { fails++; console.log(`FAIL ${p.slug} case ${i + 1}: got ${JSON.stringify(got)} want ${JSON.stringify(t.expected)}  args=${JSON.stringify(t.args)}`); }
  });
}
console.log(`\n${P.length} problems, ${count} test cases, ${fails} failures`);
console.log("ids unique:", new Set(P.map(p => p.id)).size === P.length, "| slugs unique:", new Set(P.map(p => p.slug)).size === P.length);
