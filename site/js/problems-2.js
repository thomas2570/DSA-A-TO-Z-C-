/* Problem bank — part 2: matrices, recursion, math, STL + patterns. */
window.PROBLEMS = window.PROBLEMS || [];

window.PROBLEMS.push(
{
  id: 23, slug: "spiral-matrix", title: "Spiral Matrix", difficulty: "medium", topics: ["2D Array", "Simulation"],
  xp: 75, fn: "spiralOrder",
  statement: `<p>Return all elements of the <code>m × n</code> matrix in spiral order, starting at the top-left and
  moving clockwise.</p>`,
  examples: [
    { in: "matrix = [[1,2,3],[4,5,6],[7,8,9]]", out: "[1,2,3,6,9,8,7,4,5]" },
    { in: "matrix = [[1,2,3,4],[5,6,7,8],[9,10,11,12]]", out: "[1,2,3,4,8,12,11,10,9,5,6,7]" }
  ],
  constraints: ["1 ≤ m, n ≤ 20", "Matrix is rectangular"],
  hints: [
    "Keep four boundaries: sRow, sCol, eRow, eCol and walk top → right → bottom → left.",
    "Guard the bottom and left walks with a boundary check, otherwise a single row or column repeats."
  ],
  starter: `function spiralOrder(matrix) {
  // write your code here
}`,
  cpp: { file: "2DArray/SpiralMatrix.cpp", code: `vector<int> spiralOrder(vector<vector<int>>& m) {
    vector<int> out;
    int srow = 0, scol = 0;
    int erow = m.size() - 1, ecol = m[0].size() - 1;

    while (srow <= erow && scol <= ecol) {
        for (int j = scol; j <= ecol; j++) out.push_back(m[srow][j]);          // top
        for (int i = srow + 1; i <= erow; i++) out.push_back(m[i][ecol]);      // right

        for (int j = ecol - 1; j >= scol; j--) {                               // bottom
            if (srow == erow) break;                                           // single row guard
            out.push_back(m[erow][j]);
        }
        for (int i = erow - 1; i > srow; i--) {                                // left
            if (scol == ecol) break;                                           // single col guard
            out.push_back(m[i][scol]);
        }
        srow++; scol++; erow--; ecol--;
    }
    return out;
}` },
  tests: [
    { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
    { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
    { args: [[[1]]], expected: [1] },
    { args: [[[1, 2], [3, 4]]], expected: [1, 2, 4, 3] },
    { args: [[[1, 2, 3]]], expected: [1, 2, 3] }
  ]
},
{
  id: 24, slug: "diagonal-sum", title: "Matrix Diagonal Sum", difficulty: "easy", topics: ["2D Array"],
  xp: 35, fn: "diagonalSum",
  statement: `<p>Given a square matrix, return the sum of both diagonals. A cell on both diagonals must be counted
  <strong>once</strong>.</p>`,
  examples: [
    { in: "mat = [[1,2,3],[4,5,6],[7,8,9]]", out: "25", note: "1+5+9 + 3+7 = 25 (5 counted once)" },
    { in: "mat = [[1,2],[3,4]]", out: "10" }
  ],
  constraints: ["1 ≤ n ≤ 100", "1 ≤ mat[i][j] ≤ 100"],
  hints: [
    "Main diagonal is (i, i); anti-diagonal is (i, n−1−i).",
    "Skip the anti-diagonal cell when i === n−1−i, or subtract the middle cell once at the end."
  ],
  starter: `function diagonalSum(mat) {
  // write your code here
}`,
  cpp: { file: "2DArray/digonalsum.cpp", code: `int diagonalSum(vector<vector<int>>& mat, int n) {
    int sum = 0;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (i == j)            sum += mat[i][j];
            else if (j == n - i - 1) sum += mat[i][j];   // overlap counted once
        }
    }
    return sum;
}` },
  tests: [
    { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: 25 },
    { args: [[[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]], expected: 8 },
    { args: [[[5]]], expected: 5 },
    { args: [[[1, 2], [3, 4]]], expected: 10 }
  ]
},
{
  id: 25, slug: "search-a-2d-matrix", title: "Search in Sorted Matrix", difficulty: "medium", topics: ["2D Array", "Searching"],
  xp: 60, fn: "searchMatrix",
  statement: `<p>Each row is sorted ascending and the first value of a row is greater than the last value of the row
  above. Return <code>true</code> if <code>target</code> exists.</p>
  <p>Start at the top-right corner and walk — that gives O(m + n).</p>`,
  examples: [
    { in: "matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3", out: "true" },
    { in: "same matrix, target = 13", out: "false" }
  ],
  constraints: ["1 ≤ m, n ≤ 100", "-10⁴ ≤ matrix[i][j], target ≤ 10⁴"],
  hints: [
    "From the top-right cell every move is decided: value too big → go left, too small → go down.",
    "Stop when the row passes the bottom or the column passes the left edge."
  ],
  starter: `function searchMatrix(matrix, target) {
  // write your code here
}`,
  cpp: { file: "2DArray/searchingsortedmatrix.cpp", code: `bool search(vector<vector<int>>& mat, int n, int m, int key) {
    int i = 0, j = m - 1;                    // top-right corner

    while (i < n && j >= 0) {
        if (mat[i][j] == key)      return true;
        else if (mat[i][j] > key)  j--;      // too big -> left
        else                       i++;      // too small -> down
    }
    return false;
}` },
  tests: [
    { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], expected: true },
    { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], expected: false },
    { args: [[[1]], 1], expected: true },
    { args: [[[1]], 2], expected: false },
    { args: [[[1, 2], [3, 4]], 4], expected: true }
  ]
},
{
  id: 26, slug: "transpose-matrix", title: "Transpose a Matrix", difficulty: "easy", topics: ["2D Array"],
  xp: 30, fn: "transpose",
  statement: `<p>Return the transpose of <code>mat</code>: rows become columns. The matrix may not be square, so
  build a new <code>n × m</code> grid.</p>`,
  examples: [
    { in: "mat = [[1,2,3],[4,5,6]]", out: "[[1,4],[2,5],[3,6]]" },
    { in: "mat = [[1,2],[3,4]]", out: "[[1,3],[2,4]]" }
  ],
  constraints: ["1 ≤ m, n ≤ 100"],
  hints: ["out[c][r] = mat[r][c].", "Pre-allocate n rows of length m so you never push into undefined."],
  starter: `function transpose(mat) {
  // write your code here
}`,
  cpp: { file: null, code: `vector<vector<int>> transpose(vector<vector<int>>& mat) {
    int n = mat.size(), m = mat[0].size();
    vector<vector<int>> out(m, vector<int>(n));

    for (int r = 0; r < n; r++)
        for (int c = 0; c < m; c++)
            out[c][r] = mat[r][c];

    return out;
}` },
  tests: [
    { args: [[[1, 2, 3], [4, 5, 6]]], expected: [[1, 4], [2, 5], [3, 6]] },
    { args: [[[1]]], expected: [[1]] },
    { args: [[[1, 2], [3, 4]]], expected: [[1, 3], [2, 4]] },
    { args: [[[1, 2, 3]]], expected: [[1], [2], [3]] }
  ]
},
{
  id: 27, slug: "factorial", title: "Factorial (Recursive)", difficulty: "easy", topics: ["Recursion"],
  xp: 25, fn: "factorial",
  statement: `<p>Return <code>n!</code> using recursion. By definition <code>0! = 1! = 1</code>.</p>`,
  examples: [
    { in: "n = 5", out: "120" },
    { in: "n = 0", out: "1" }
  ],
  constraints: ["0 ≤ n ≤ 15"],
  hints: ["Base case: n <= 1 returns 1.", "Recursive case: n * factorial(n - 1)."],
  starter: `function factorial(n) {
  // write your code here
}`,
  cpp: { file: "RECURSION/Lecture03/factorial.cpp", code: `int f(int n) {
    if (n == 0 || n == 1) return 1;      // base case

    return n * f(n - 1);                 // recursive call
}` },
  tests: [
    { args: [0], expected: 1 },
    { args: [1], expected: 1 },
    { args: [5], expected: 120 },
    { args: [7], expected: 5040 },
    { args: [10], expected: 3628800 }
  ]
},
{
  id: 28, slug: "fibonacci-number", title: "Fibonacci Number", difficulty: "easy", topics: ["Recursion", "DP"],
  xp: 35, fn: "fib",
  statement: `<p>Return the n-th Fibonacci number, where <code>F(0) = 0</code>, <code>F(1) = 1</code> and
  <code>F(n) = F(n−1) + F(n−2)</code>.</p>
  <p>The naive recursion is O(2ⁿ) — iterate or memoise to keep it fast.</p>`,
  examples: [
    { in: "n = 10", out: "55" },
    { in: "n = 20", out: "6765" }
  ],
  constraints: ["0 ≤ n ≤ 30"],
  hints: ["Two rolling variables are enough: prev, curr = curr, prev + curr.", "Recursive version: if (n <= 1) return n;"],
  starter: `function fib(n) {
  // write your code here
}`,
  cpp: { file: "RECURSION/Lecture04/fibonaci.cpp", code: `int f(int n) {
    if (n <= 1) return n;                // base case

    int last  = f(n - 1);
    int slast = f(n - 2);
    return last + slast;
}` },
  tests: [
    { args: [0], expected: 0 },
    { args: [1], expected: 1 },
    { args: [2], expected: 1 },
    { args: [10], expected: 55 },
    { args: [20], expected: 6765 },
    { args: [30], expected: 832040 }
  ]
},
{
  id: 29, slug: "sum-of-first-n-numbers", title: "Sum of First N Numbers", difficulty: "easy", topics: ["Recursion"],
  xp: 20, fn: "sumFirstN",
  statement: `<p>Return <code>1 + 2 + … + n</code> using recursion instead of a loop or the closed formula.</p>`,
  examples: [
    { in: "n = 5", out: "15" },
    { in: "n = 100", out: "5050" }
  ],
  constraints: ["0 ≤ n ≤ 10⁴"],
  hints: ["Base case n === 0 returns 0.", "Otherwise n + sumFirstN(n − 1)."],
  starter: `function sumFirstN(n) {
  // write your code here
}`,
  cpp: { file: "RECURSION/Lecture03/sumFirtNnum.cpp", code: `int sum(int n) {
    if (n == 0) return 0;            // base case

    return n + sum(n - 1);           // parameterised recursion
}` },
  tests: [
    { args: [0], expected: 0 },
    { args: [1], expected: 1 },
    { args: [5], expected: 15 },
    { args: [100], expected: 5050 }
  ]
},
{
  id: 30, slug: "pow-x-n", title: "Pow(x, n)", difficulty: "medium", topics: ["Math", "Recursion"],
  xp: 65, fn: "myPow",
  statement: `<p>Implement <code>pow(x, n)</code> which computes <code>x</code> raised to the integer power
  <code>n</code>. <code>n</code> may be negative.</p>
  <p>Binary exponentiation gets O(log |n|).</p>`,
  examples: [
    { in: "x = 2, n = 10", out: "1024" },
    { in: "x = 2, n = -2", out: "0.25" }
  ],
  constraints: ["-100 < x < 100", "-2³¹ ≤ n ≤ 2³¹ − 1", "Answers compared with 1e-6 tolerance"],
  hints: [
    "x^n = (x^(n/2))² when n is even, and x · x^(n−1) when odd.",
    "For negative n, invert: x^(-n) = 1 / x^n."
  ],
  starter: `function myPow(x, n) {
  // write your code here
}`,
  cpp: { file: null, code: `double myPow(double x, long long n) {
    if (n < 0) { x = 1 / x; n = -n; }

    double result = 1;
    while (n > 0) {
        if (n & 1) result *= x;      // odd bit set
        x *= x;                      // square the base
        n >>= 1;                     // next bit
    }
    return result;
}` },
  tests: [
    { args: [2, 10], expected: 1024, float: true },
    { args: [2.1, 3], expected: 9.261, float: true },
    { args: [2, -2], expected: 0.25, float: true },
    { args: [1, 0], expected: 1, float: true },
    { args: [-2, 3], expected: -8, float: true }
  ]
},
{
  id: 31, slug: "is-prime", title: "Check Prime", difficulty: "easy", topics: ["Math", "Number Theory"],
  xp: 30, fn: "isPrime",
  statement: `<p>Return <code>true</code> if <code>n</code> is a prime number. 1 is not prime.</p>
  <p>You only need to test divisors up to √n.</p>`,
  examples: [
    { in: "n = 23", out: "true" },
    { in: "n = 4", out: "false" }
  ],
  constraints: ["0 ≤ n ≤ 10⁶"],
  hints: ["Handle n < 2 first.", "Loop i from 2 while i * i <= n and return false on a divisor."],
  starter: `function isPrime(n) {
  // write your code here
}`,
  cpp: { file: "Function/prime.cpp", code: `bool isprime(int n) {
    if (n == 1) return false;

    for (int i = 2; (long long)i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}` },
  tests: [
    { args: [2], expected: true },
    { args: [23], expected: true },
    { args: [1], expected: false },
    { args: [4], expected: false },
    { args: [97], expected: true },
    { args: [0], expected: false }
  ]
},
{
  id: 32, slug: "ncr-binomial", title: "nCr — Binomial Coefficient", difficulty: "easy", topics: ["Math", "Functions"],
  xp: 30, fn: "nCr",
  statement: `<p>Return <code>nCr = n! / (r! · (n−r)!)</code> using your own factorial helper.</p>`,
  examples: [
    { in: "n = 4, r = 2", out: "6" },
    { in: "n = 10, r = 3", out: "120" }
  ],
  constraints: ["0 ≤ r ≤ n ≤ 20"],
  hints: ["factorial(0) must be 1.", "Multiply stepwise to avoid huge intermediate values: res = res * (n−r+i) / i."],
  starter: `function nCr(n, r) {
  // write your code here
}`,
  cpp: { file: "Function/binomial.cpp", code: `int factorial(int n) {
    int fact = 1;
    for (int i = 1; i <= n; i++) fact *= i;
    return fact;
}

int binCoff(int n, int r) {
    return factorial(n) / (factorial(r) * factorial(n - r));
}` },
  tests: [
    { args: [4, 2], expected: 6 },
    { args: [5, 0], expected: 1 },
    { args: [10, 3], expected: 120 },
    { args: [5, 5], expected: 1 },
    { args: [20, 10], expected: 184756 }
  ]
},
{
  id: 33, slug: "binary-to-decimal", title: "Binary to Decimal", difficulty: "easy", topics: ["Math", "Binary"],
  xp: 25, fn: "binToDec",
  statement: `<p>Convert the binary number given in decimal-looking form (e.g. <code>1011</code>) to its decimal value.</p>
  <p>Walk digits from the right, multiplying a running power of 2.</p>`,
  examples: [
    { in: "bin = 101", out: "5" },
    { in: "bin = 1111", out: "15" }
  ],
  constraints: ["0 ≤ bin ≤ 1111111111 (digits are 0/1)"],
  hints: ["power starts at 1 (2^0) and doubles each step.", "Use n % 10 for the digit and Math.floor(n / 10) to shrink."],
  starter: `function binToDec(bin) {
  // write your code here
}`,
  cpp: { file: "BinaryNumber/main.cpp", code: `void binToDec(int n) {
    int decNum = 0;
    int pow = 1;                 // 2^0

    while (n > 0) {
        int lastDig = n % 10;
        decNum += lastDig * pow;
        pow = pow * 2;
        n = n / 10;
    }
    cout << decNum << endl;
}` },
  tests: [
    { args: [101], expected: 5 },
    { args: [0], expected: 0 },
    { args: [1111], expected: 15 },
    { args: [100000], expected: 32 },
    { args: [1], expected: 1 }
  ]
},
{
  id: 34, slug: "decimal-to-binary", title: "Decimal to Binary", difficulty: "easy", topics: ["Math", "Binary"],
  xp: 30, fn: "decToBin",
  statement: `<p>Return the binary representation of <code>n</code> as a string with no leading zeros
  (<code>0</code> becomes <code>"0"</code>).</p>`,
  examples: [
    { in: "n = 5", out: '"101"' },
    { in: "n = 255", out: '"11111111"' }
  ],
  constraints: ["0 ≤ n ≤ 10⁹"],
  hints: ["Collect n % 2 from the least significant bit, then reverse.", "Handle n === 0 before the loop."],
  starter: `function decToBin(n) {
  // write your code here
}`,
  cpp: { file: "BinaryNumber/main2.cpp", code: `string decToBin(int n) {
    if (n == 0) return "0";

    string bits = "";
    while (n > 0) {
        bits += char('0' + n % 2);     // lsb first
        n /= 2;
    }
    reverse(bits.begin(), bits.end());
    return bits;
}` },
  tests: [
    { args: [5], expected: "101" },
    { args: [0], expected: "0" },
    { args: [10], expected: "1010" },
    { args: [255], expected: "11111111" },
    { args: [1], expected: "1" }
  ]
},
{
  id: 35, slug: "valid-parentheses", title: "Valid Parentheses", difficulty: "easy", topics: ["STL", "Stack", "String"],
  xp: 40, fn: "isValid",
  statement: `<p>Given a string containing only <code>()[]{}</code>, decide whether every bracket is closed in the
  right order.</p>
  <p>This is the classic stack problem.</p>`,
  examples: [
    { in: 's = "()[]{}"', out: "true" },
    { in: 's = "([)]"', out: "false", note: "order matters" }
  ],
  constraints: ["0 ≤ s.length ≤ 10⁴"],
  hints: [
    "Push every opening bracket; on a closing bracket the stack top must match.",
    "Return false early on a mismatch, and finally check the stack is empty."
  ],
  starter: `function isValid(s) {
  // write your code here
}`,
  cpp: { file: null, code: `bool isValid(string s) {
    stack<char> st;

    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();

            if (c == ')' && top != '(') return false;
            if (c == ']' && top != '[') return false;
            if (c == '}' && top != '{') return false;
        }
    }
    return st.empty();
}` },
  tests: [
    { args: ["()"], expected: true },
    { args: ["()[]{}"], expected: true },
    { args: ["(]"], expected: false },
    { args: ["([)]"], expected: false },
    { args: ["{[]}"], expected: true },
    { args: [""], expected: true }
  ]
},
{
  id: 36, slug: "kth-largest-element", title: "Kth Largest Element", difficulty: "medium", topics: ["STL", "Heap", "Sorting"],
  xp: 60, fn: "findKthLargest",
  statement: `<p>Return the k-th largest element in <code>nums</code> (counting duplicates).</p>
  <p>Sorting is O(n log n); a min-heap of size k is O(n log k).</p>`,
  examples: [
    { in: "nums = [3,2,1,5,6,4], k = 2", out: "5" },
    { in: "nums = [3,2,3,1,2,4,5,5,6], k = 4", out: "4" }
  ],
  constraints: ["1 ≤ k ≤ nums.length ≤ 10⁵"],
  hints: [
    "Keep a min-heap with at most k items; pop when the size exceeds k.",
    "The heap root is then the k-th largest."
  ],
  starter: `function findKthLargest(nums, k) {
  // write your code here
}`,
  cpp: { file: null, code: `int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minHeap;   // smallest on top

    for (int x : nums) {
        minHeap.push(x);
        if ((int)minHeap.size() > k) minHeap.pop();
    }
    return minHeap.top();
}` },
  tests: [
    { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
    { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
    { args: [[1], 1], expected: 1 },
    { args: [[2, 1], 2], expected: 1 }
  ]
},
{
  id: 37, slug: "right-triangle-pattern", title: "Right Triangle Pattern", difficulty: "easy", topics: ["Patterns", "Loops"],
  xp: 20, fn: "triangle",
  statement: `<p>Return an array of <code>n</code> strings forming a right-angled star triangle, padding each row with
  spaces so the triangle is left-aligned:</p>
  <pre class="code-block">*
**
***</pre>`,
  examples: [
    { in: "n = 3", out: '["*","**","***"]' },
    { in: "n = 1", out: '["*"]' }
  ],
  constraints: ["0 ≤ n ≤ 100"],
  hints: ["Row i has i + 1 stars.", "Build each row with '*'.repeat(row)."],
  starter: `function triangle(n) {
  // write your code here
}`,
  cpp: { file: null, code: `void pattern(int n) {
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) {
            cout << "*";
        }
        cout << endl;
    }
}` },
  tests: [
    { args: [3], expected: ["*", "**", "***"] },
    { args: [1], expected: ["*"] },
    { args: [5], expected: ["*", "**", "***", "****", "*****"] },
    { args: [0], expected: [] }
  ]
},
{
  id: 38, slug: "trapping-rain-water", title: "Trapping Rain Water", difficulty: "hard", topics: ["Array", "Two Pointers"],
  xp: 120, fn: "trap",
  statement: `<p>Elevation <code>height</code> describes bars of width 1. After rain, water sits in the valleys.
  Return how many units of water are trapped.</p>`,
  examples: [
    { in: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", out: "6" },
    { in: "height = [4,2,0,3,2,5]", out: "9" }
  ],
  constraints: ["1 ≤ height.length ≤ 2·10⁴", "0 ≤ height[i] ≤ 10⁵"],
  hints: [
    "Water above i = min(maxLeft, maxRight) − height[i].",
    "Two pointers with running maxima gives O(1) extra space: move the smaller side inward."
  ],
  starter: `function trap(height) {
  // write your code here
}`,
  cpp: { file: null, code: `int trap(vector<int>& h) {
    int l = 0, r = h.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;

    while (l < r) {
        if (h[l] < h[r]) {
            leftMax = max(leftMax, h[l]);
            water += leftMax - h[l++];
        } else {
            rightMax = max(rightMax, h[r]);
            water += rightMax - h[r--];
        }
    }
    return water;
}` },
  tests: [
    { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
    { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
    { args: [[]], expected: 0 },
    { args: [[3]], expected: 0 },
    { args: [[5, 4, 3, 2, 1]], expected: 0 },
    { args: [[1, 0, 1]], expected: 1 }
  ]
},
{
  id: 39, slug: "median-of-two-sorted-arrays", title: "Median of Two Sorted Arrays", difficulty: "hard", topics: ["Array", "Binary Search"],
  xp: 130, fn: "findMedianSortedArrays",
  statement: `<p>Return the median of two sorted arrays as a number. The combined length is at least 1.</p>
  <p>A linear merge is fine here; a binary-search partition runs in O(log(min(n, m))).</p>`,
  examples: [
    { in: "nums1 = [1,3], nums2 = [2]", out: "2.0" },
    { in: "nums1 = [1,2], nums2 = [3,4]", out: "2.5" }
  ],
  constraints: ["0 ≤ nums1.length, nums2.length ≤ 5000", "nums1.length + nums2.length ≥ 1"],
  hints: [
    "With an even total length the answer is the average of the two middle values.",
    "Merge with two pointers instead of sorting the concatenation."
  ],
  starter: `function findMedianSortedArrays(nums1, nums2) {
  // write your code here
}`,
  cpp: { file: null, code: `double findMedianSortedArrays(vector<int>& a, vector<int>& b) {
    vector<int> merged;
    int i = 0, j = 0;

    while (i < (int)a.size() && j < (int)b.size())
        merged.push_back(a[i] < b[j] ? a[i++] : b[j++]);

    while (i < (int)a.size()) merged.push_back(a[i++]);
    while (j < (int)b.size()) merged.push_back(b[j++]);

    int n = merged.size();
    if (n % 2) return merged[n / 2];
    return (merged[n / 2 - 1] + merged[n / 2]) / 2.0;
}` },
  tests: [
    { args: [[1, 3], [2]], expected: 2, float: true },
    { args: [[1, 2], [3, 4]], expected: 2.5, float: true },
    { args: [[], [1]], expected: 1, float: true },
    { args: [[0, 0], [0, 0]], expected: 0, float: true },
    { args: [[2], []], expected: 2, float: true }
  ]
}
);
