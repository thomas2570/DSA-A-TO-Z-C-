/* Problem bank — part 3: pointers & functions, basic math, conditionals, search. */
window.PROBLEMS = window.PROBLEMS || [];

window.PROBLEMS.push(
{
  id: 40, slug: "swap-two-numbers", title: "Swap Two Numbers", difficulty: "easy", topics: ["Functions", "Pointers"],
  xp: 20, fn: "swapPair",
  statement: `<p>Return the two numbers swapped. In C++ this is the classic pass-by-reference lesson: a function that takes
  copies cannot change the caller's variables, so you pass pointers or references.</p>
  <p>In JavaScript you return the new pair — arrays are passed by reference, primitives are not.</p>`,
  examples: [
    { in: "a = 3, b = 7", out: "[7,3]" },
    { in: "a = -1, b = 0", out: "[0,-1]" }
  ],
  constraints: ["-10⁹ ≤ a, b ≤ 10⁹"],
  hints: ["Return them in the opposite order.", "A swap needs a temporary value — or destructuring: [a, b] = [b, a]."],
  starter: `function swapPair(a, b) {
  // write your code here
}`,
  cpp: { file: "Pointer/argument.cpp", code: `void changeA(int a)  { a = 20; }      // pass by value   -> caller unchanged
void changeA(int *p) { *p = 20; }     // pass by pointer -> caller changed

void swapVals(int &a, int &b) {       // pass by reference
    int temp = a;
    a = b;
    b = temp;
}` },
  tests: [
    { args: [3, 7], expected: [7, 3] },
    { args: [-1, 0], expected: [0, -1] },
    { args: [5, 5], expected: [5, 5] },
    { args: [100, -100], expected: [-100, 100] }
  ]
},
{
  id: 41, slug: "count-digits", title: "Count Digits", difficulty: "easy", topics: ["Math", "Loops"],
  xp: 25, fn: "countDigits",
  statement: `<p>Return how many digits <code>n</code> has. Ignore the sign, and <code>0</code> has one digit.</p>`,
  examples: [
    { in: "n = 1234", out: "4" },
    { in: "n = -250", out: "3" }
  ],
  constraints: ["-10⁹ ≤ n ≤ 10⁹"],
  hints: [
    "Peel digits with n % 10 and shrink with Math.floor(n / 10) until nothing is left.",
    "Handle 0 before the loop, otherwise the count stays 0."
  ],
  starter: `function countDigits(n) {
  // write your code here
}`,
  cpp: { file: null, code: `int count(int n) {
    if (n == 0) return 1;

    int cnt = 0;
    while (n > 0) {
        int lastDigit = n % 10;
        cnt = cnt + 1;
        n = n / 10;
    }
    return cnt;
}` },
  tests: [
    { args: [0], expected: 1 },
    { args: [7], expected: 1 },
    { args: [1234], expected: 4 },
    { args: [100000], expected: 6 },
    { args: [-250], expected: 3 }
  ]
},
{
  id: 42, slug: "reverse-number", title: "Reverse a Number", difficulty: "easy", topics: ["Math", "Loops"],
  xp: 30, fn: "reverseNumber",
  statement: `<p>Reverse the digits of the integer <code>n</code>. Keep the sign, and trailing zeros disappear.</p>`,
  examples: [
    { in: "n = 1234", out: "4321" },
    { in: "n = -560", out: "-65" }
  ],
  constraints: ["-10⁹ ≤ n ≤ 10⁹"],
  hints: [
    "Build the result as rev * 10 + (n % 10), then divide n by 10.",
    "Take Math.abs first and re-apply the sign at the end."
  ],
  starter: `function reverseNumber(n) {
  // write your code here
}`,
  cpp: { file: null, code: `int reverseNum(int n) {
    int sign = (n < 0) ? -1 : 1;
    n = abs(n);

    int revNum = 0;
    while (n > 0) {
        int lastDigit = n % 10;
        revNum = (revNum * 10) + lastDigit;
        n = n / 10;
    }
    return sign * revNum;
}` },
  tests: [
    { args: [1234], expected: 4321 },
    { args: [100], expected: 1 },
    { args: [0], expected: 0 },
    { args: [-560], expected: -65 },
    { args: [7], expected: 7 }
  ]
},
{
  id: 43, slug: "sum-of-digits", title: "Sum of Digits", difficulty: "easy", topics: ["Math", "Loops"],
  xp: 25, fn: "sumDigits",
  statement: `<p>Return the sum of the digits of <code>n</code>, ignoring the sign.</p>`,
  examples: [
    { in: "n = 1234", out: "10" },
    { in: "n = -506", out: "11" }
  ],
  constraints: ["-10⁹ ≤ n ≤ 10⁹"],
  hints: ["Same digit-peeling loop as Count Digits, but add instead of counting.", "Math.abs first so the sign never subtracts."],
  starter: `function sumDigits(n) {
  // write your code here
}`,
  cpp: { file: null, code: `int sumDigits(int n) {
    n = abs(n);

    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}` },
  tests: [
    { args: [1234], expected: 10 },
    { args: [0], expected: 0 },
    { args: [-506], expected: 11 },
    { args: [999], expected: 27 },
    { args: [7], expected: 7 }
  ]
},
{
  id: 44, slug: "grade-from-marks", title: "Grade from Marks", difficulty: "easy", topics: ["Conditionals"],
  xp: 25, fn: "grade",
  statement: `<p>The school's grading rules:</p>
  <ul>
    <li>below 25 → <code>"F"</code>, 25–44 → <code>"E"</code>, 45–49 → <code>"D"</code></li>
    <li>50–59 → <code>"C"</code>, 60–79 → <code>"B"</code>, 80–100 → <code>"A"</code></li>
  </ul>
  <p>Anything below 0 or above 100 is <code>"Invalid"</code>.</p>`,
  examples: [
    { in: "marks = 44", out: '"E"' },
    { in: "marks = 80", out: '"A"' }
  ],
  constraints: ["-10⁹ ≤ marks ≤ 10⁹"],
  hints: ["An if / else-if ladder in ascending order is enough.", "Check the invalid range first so it cannot fall through to a grade."],
  starter: `function grade(marks) {
  // write your code here
}`,
  cpp: { file: "Basic/problem1.cpp", code: `int main() {
    int marks; cin >> marks;

    if (marks < 0 || marks > 100) cout << "Invalid";
    else if (marks < 25)  cout << "F";
    else if (marks <= 44) cout << "E";
    else if (marks <= 49) cout << "D";
    else if (marks <= 59) cout << "C";
    else if (marks <= 79) cout << "B";
    else                  cout << "A";
}` },
  tests: [
    { args: [10], expected: "F" },
    { args: [25], expected: "E" },
    { args: [44], expected: "E" },
    { args: [45], expected: "D" },
    { args: [49], expected: "D" },
    { args: [50], expected: "C" },
    { args: [59], expected: "C" },
    { args: [60], expected: "B" },
    { args: [79], expected: "B" },
    { args: [80], expected: "A" },
    { args: [100], expected: "A" },
    { args: [101], expected: "Invalid" },
    { args: [-1], expected: "Invalid" }
  ]
},
{
  id: 45, slug: "job-eligibility", title: "Job Eligibility", difficulty: "easy", topics: ["Conditionals"],
  xp: 25, fn: "eligibility",
  statement: `<p>Return the hiring status for a given <code>age</code>, using exactly these strings:</p>
  <ul>
    <li><code>"not eligible"</code> — under 18</li>
    <li><code>"eligible"</code> — 18 to 54</li>
    <li><code>"eligible, retirement soon"</code> — 55 to 57</li>
    <li><code>"retirement time"</code> — above 57</li>
  </ul>`,
  examples: [
    { in: "age = 55", out: '"eligible, retirement soon"' },
    { in: "age = 58", out: '"retirement time"' }
  ],
  constraints: ["0 ≤ age ≤ 150"],
  hints: ["Order the branches from smallest to largest.", "The 55–57 band is a nested check inside the eligible branch."],
  starter: `function eligibility(age) {
  // write your code here
}`,
  cpp: { file: "Basic/problem2.cpp", code: `if (age < 18) {
    cout << "not eligible";
} else if (age <= 57) {
    cout << "eligible";
    if (age >= 55) cout << ", retirement soon";   // nested if
} else {
    cout << "retirement time";
}` },
  tests: [
    { args: [0], expected: "not eligible" },
    { args: [17], expected: "not eligible" },
    { args: [18], expected: "eligible" },
    { args: [54], expected: "eligible" },
    { args: [55], expected: "eligible, retirement soon" },
    { args: [57], expected: "eligible, retirement soon" },
    { args: [58], expected: "retirement time" },
    { args: [90], expected: "retirement time" }
  ]
},
{
  id: 46, slug: "linear-search", title: "Linear Search", difficulty: "easy", topics: ["Array", "Searching"],
  xp: 25, fn: "linearSearch",
  statement: `<p>Return the index of the first occurrence of <code>target</code> in <code>nums</code>, or <code>-1</code>
  when it is absent. Unlike binary search, the array does not need to be sorted.</p>`,
  examples: [
    { in: "nums = [2,4,6,8,10], target = 8", out: "3" },
    { in: "nums = [1,2,3], target = 4", out: "-1" }
  ],
  constraints: ["0 ≤ nums.length ≤ 10⁵"],
  hints: ["Walk left to right and return the first match.", "Return -1 only after the loop finishes."],
  starter: `function linearSearch(nums, target) {
  // write your code here
}`,
  cpp: { file: "Array/linear.cpp", code: `int linearsearch(int *arr, int n, int key) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == key) return i;
    }
    return -1;
}` },
  tests: [
    { args: [[2, 4, 6, 8, 10, 12, 14, 16], 10], expected: 4 },
    { args: [[1, 2, 3], 4], expected: -1 },
    { args: [[], 1], expected: -1 },
    { args: [[5], 5], expected: 0 },
    { args: [[1, 2, 2, 3], 2], expected: 1 }
  ]
},
{
  id: 47, slug: "overloaded-add", title: "Overloaded Add", difficulty: "easy", topics: ["Functions", "Overloading"],
  xp: 30, fn: "add",
  statement: `<p>C++ lets you declare <code>sum(int,int)</code> and <code>sum(double,double)</code> with the same name.
  JavaScript has one function, so the behaviour depends on the argument types:</p>
  <ul>
    <li>two numbers → their numeric sum</li>
    <li>anything else → the two values joined as strings</li>
  </ul>`,
  examples: [
    { in: "add(2, 3)", out: "5" },
    { in: 'add("a", "b")', out: '"ab"' }
  ],
  constraints: ["Arguments are numbers or strings"],
  hints: ["typeof x === 'number' on both arguments decides the branch.", "String(a) + String(b) gives the join for the mixed case."],
  starter: `function add(a, b) {
  // write your code here
}`,
  cpp: { file: "FunctionOverloading/main.cpp", code: `int sum(int a, int b) {
    return a + b;
}

double sum(double a, double b) {
    return a + b;
}

int main() {
    cout << sum(2, 3) << endl;        // int overload
    cout << sum(1.5, 2.5) << endl;    // double overload
}` },
  tests: [
    { args: [2, 3], expected: 5 },
    { args: [1.5, 2.5], expected: 4 },
    { args: ["a", "b"], expected: "ab" },
    { args: [1, "2"], expected: "12" },
    { args: [-3, 4], expected: 1 }
  ]
}
);
