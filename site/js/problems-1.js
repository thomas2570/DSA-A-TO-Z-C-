/* Problem bank — part 1: arrays & strings.
   Every problem is auto-graded in the browser with the test cases below. */
window.PROBLEMS = window.PROBLEMS || [];

window.PROBLEMS.push(
{
  id: 1, slug: "two-sum", title: "Two Sum", difficulty: "easy", topics: ["Array", "Hashing"],
  xp: 40, fn: "twoSum",
  statement: `<p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return the
  <strong>indices</strong> of the two numbers that add up to <code>target</code>, smaller index first.</p>
  <p>Each input has exactly one answer and you may not use the same element twice.</p>`,
  examples: [
    { in: "nums = [2,7,11,15], target = 9", out: "[0,1]", note: "nums[0] + nums[1] = 2 + 7 = 9" },
    { in: "nums = [3,2,4], target = 6", out: "[1,2]" }
  ],
  constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i], target ≤ 10⁹", "Exactly one valid answer"],
  hints: [
    "The brute force pair loop is O(n²). What information are you recomputing?",
    "For each x you need target − x. A hash map answers “have I seen it?” in O(1)."
  ],
  starter: `function twoSum(nums, target) {
  // return [i, j] such that nums[i] + nums[j] === target
  // write your code here
}`,
  cpp: { file: null, code: `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;      // value -> index
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}` },
  tests: [
    { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { args: [[3, 2, 4], 6], expected: [1, 2] },
    { args: [[3, 3], 6], expected: [0, 1] },
    { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
    { args: [[0, 4, 3, 0], 0], expected: [0, 3] }
  ]
},
{
  id: 2, slug: "best-time-to-buy-and-sell-stock", title: "Best Time to Buy and Sell Stock", difficulty: "easy", topics: ["Array", "Greedy"],
  xp: 40, fn: "maxProfit",
  statement: `<p>You are given <code>prices</code> where <code>prices[i]</code> is the price of a stock on day i.
  Buy on one day and sell on a later day. Return the maximum profit, or <code>0</code> if no profit is possible.</p>`,
  examples: [
    { in: "prices = [7,1,5,3,6,4]", out: "5", note: "buy on day 2 (price 1), sell on day 5 (price 6)" },
    { in: "prices = [7,6,4,3,1]", out: "0" }
  ],
  constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
  hints: [
    "Track the cheapest price seen so far and the best profit so far.",
    "One pass is enough: profit = price − minSoFar."
  ],
  starter: `function maxProfit(prices) {
  // write your code here
}`,
  cpp: { file: null, code: `int maxProfit(vector<int>& prices) {
    int best = 0, minSoFar = INT_MAX;
    for (int p : prices) {
        minSoFar = min(minSoFar, p);
        best = max(best, p - minSoFar);
    }
    return best;
}` },
  tests: [
    { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
    { args: [[7, 6, 4, 3, 1]], expected: 0 },
    { args: [[2, 4, 1]], expected: 2 },
    { args: [[1, 2]], expected: 1 },
    { args: [[3, 2, 6, 5, 0, 3]], expected: 4 }
  ]
},
{
  id: 3, slug: "maximum-subarray", title: "Maximum Subarray (Kadane)", difficulty: "medium", topics: ["Array", "DP"],
  xp: 70, fn: "maxSubArray",
  statement: `<p>Given an integer array <code>nums</code>, find the contiguous subarray with the largest sum and return that sum.</p>
  <p>The subarray must contain at least one number, so the answer is negative when every value is negative.</p>`,
  examples: [
    { in: "nums = [-2,1,-3,4,-1,2,1,-5,4]", out: "6", note: "[4,-1,2,1] is the best subarray" },
    { in: "nums = [1]", out: "1" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
  hints: [
    "Kadane: extend the current run only while the running sum is worth keeping.",
    "current = max(nums[i], current + nums[i]); best = max(best, current)."
  ],
  starter: `function maxSubArray(nums) {
  // write your code here
}`,
  cpp: { file: null, code: `int maxSubArray(vector<int>& nums) {
    int best = nums[0], curr = nums[0];

    for (int i = 1; i < (int)nums.size(); i++) {
        curr = max(nums[i], curr + nums[i]);   // kadane's step
        best = max(best, curr);
    }
    return best;
}` },
  tests: [
    { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
    { args: [[1]], expected: 1 },
    { args: [[5, 4, -1, 7, 8]], expected: 23 },
    { args: [[-3, -1, -2]], expected: -1 },
    { args: [[2, -3, 6, -5, 4, 2]], expected: 7 }
  ]
},
{
  id: 4, slug: "reverse-array", title: "Reverse an Array", difficulty: "easy", topics: ["Array", "Two Pointers"],
  xp: 25, fn: "reverseArray",
  statement: `<p>Return a new array that is <code>nums</code> reversed. Do it with two pointers moving inward instead of
  allocating a second copy and copying element by element.</p>`,
  examples: [
    { in: "nums = [5,4,3,9,2]", out: "[2,9,3,4,5]" },
    { in: "nums = [1,2,3]", out: "[3,2,1]" }
  ],
  constraints: ["0 ≤ nums.length ≤ 10⁵"],
  hints: ["Swap nums[st] with nums[end], then st++, end−−.", "Stop when st >= end."],
  starter: `function reverseArray(nums) {
  // write your code here
}`,
  cpp: { file: "Array/reverse.cpp", code: `void reverseArr(int *arr, int n) {      // 2-pointer approach, O(1) extra space
    int start = 0, end = n - 1;

    while (start < end) {
        int temp = arr[start];
        arr[start] = arr[end];
        arr[end] = temp;
        start++;
        end--;
    }
}` },
  tests: [
    { args: [[5, 4, 3, 9, 2]], expected: [2, 9, 3, 4, 5] },
    { args: [[1, 2, 3]], expected: [3, 2, 1] },
    { args: [[7]], expected: [7] },
    { args: [[]], expected: [] },
    { args: [[1, 2, 3, 4]], expected: [4, 3, 2, 1] }
  ]
},
{
  id: 5, slug: "largest-and-smallest", title: "Largest and Smallest Element", difficulty: "easy", topics: ["Array"],
  xp: 25, fn: "largestAndSmallest",
  statement: `<p>Return <code>[min, max]</code> of <code>nums</code> in a single pass over the array.</p>`,
  examples: [
    { in: "nums = [5,4,3,9,12]", out: "[3,12]" },
    { in: "nums = [-4,-9,0]", out: "[-9,0]" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵"],
  hints: ["Seed both values with nums[0], then compare each element once."],
  starter: `function largestAndSmallest(nums) {
  // write your code here
}`,
  cpp: { file: "Array/largestarr.cpp", code: `int main() {
    int arr[] = {5, 4, 3, 9, 12};
    int n = sizeof(arr) / sizeof(int);

    int max = arr[0], min = arr[0];
    for (int i = 0; i < n; i++) {
        if (arr[i] > max) max = arr[i];
        if (arr[i] < min) min = arr[i];
    }
    cout << "largest = " << max << ", smallest = " << min << endl;
}` },
  tests: [
    { args: [[5, 4, 3, 9, 12]], expected: [3, 12] },
    { args: [[-4, -9, 0]], expected: [-9, 0] },
    { args: [[1]], expected: [1, 1] },
    { args: [[7, 7, 7]], expected: [7, 7] }
  ]
},
{
  id: 6, slug: "binary-search", title: "Binary Search", difficulty: "easy", topics: ["Array", "Searching"],
  xp: 35, fn: "binarySearch",
  statement: `<p>Given a sorted array <code>nums</code> and <code>target</code>, return the index of the target or
  <code>-1</code> if it is missing. Aim for O(log n) — do not scan linearly.</p>`,
  examples: [
    { in: "nums = [2,4,6,8,10,12,14,15], target = 12", out: "5" },
    { in: "nums = [2,4,6,8], target = 3", out: "-1" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵", "nums is sorted ascending"],
  hints: ["Keep st and end inclusive; loop while st <= end.", "mid = st + Math.floor((end - st) / 2)."],
  starter: `function binarySearch(nums, target) {
  // write your code here
}`,
  cpp: { file: "Array/binary.cpp", code: `int binSearch(int *arr, int n, int key) {
    int st = 0, end = n - 1;

    while (st <= end) {
        int mid = (st + end) / 2;
        if (arr[mid] == key)      return mid;
        else if (arr[mid] < key)  st = mid + 1;
        else                      end = mid - 1;
    }
    return -1;
}` },
  tests: [
    { args: [[2, 4, 6, 8, 10, 12, 14, 15], 12], expected: 5 },
    { args: [[2, 4, 6, 8, 10, 12, 14, 15], 1], expected: -1 },
    { args: [[1], 1], expected: 0 },
    { args: [[1, 3, 5], 3], expected: 1 },
    { args: [[-5, -2, 0, 4], -2], expected: 1 }
  ]
},
{
  id: 7, slug: "move-zeroes", title: "Move Zeroes", difficulty: "easy", topics: ["Array", "Two Pointers"],
  xp: 35, fn: "moveZeroes",
  statement: `<p>Move every <code>0</code> in <code>nums</code> to the end while keeping the relative order of the
  non-zero values. Return the resulting array.</p>`,
  examples: [
    { in: "nums = [0,1,0,3,12]", out: "[1,3,12,0,0]" },
    { in: "nums = [0,0,1]", out: "[1,0,0]" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁴"],
  hints: [
    "Keep a write pointer `w` for the next non-zero slot; copy values forward, then fill the tail with zeros.",
    "Two pointers in one pass: swap only when nums[i] !== 0."
  ],
  starter: `function moveZeroes(nums) {
  // write your code here
}`,
  cpp: { file: null, code: `void moveZeroes(vector<int>& nums) {
    int write = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] != 0) nums[write++] = nums[i];
    }
    while (write < (int)nums.size()) nums[write++] = 0;
}` },
  tests: [
    { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
    { args: [[0, 0, 1]], expected: [1, 0, 0] },
    { args: [[1, 2, 3]], expected: [1, 2, 3] },
    { args: [[0]], expected: [0] },
    { args: [[0, 0, 0, 1, 2, 0, 5]], expected: [1, 2, 5, 0, 0, 0, 0] }
  ]
},
{
  id: 8, slug: "product-of-array-except-self", title: "Product of Array Except Self", difficulty: "medium", topics: ["Array", "Prefix"],
  xp: 75, fn: "productExceptSelf",
  statement: `<p>Return <code>out</code> where <code>out[i]</code> is the product of every element except
  <code>nums[i]</code>.</p>
  <p>Solve it <strong>without division</strong> and in O(n) time.</p>`,
  examples: [
    { in: "nums = [1,2,3,4]", out: "[24,12,8,6]" },
    { in: "nums = [-1,1,0,-3,3]", out: "[0,0,9,0,0]" }
  ],
  constraints: ["2 ≤ nums.length ≤ 10⁵", "-30 ≤ nums[i] ≤ 30"],
  hints: [
    "out[i] = product of everything to the left × product of everything to the right.",
    "Build prefix products in one pass, then sweep right-to-left carrying a suffix product."
  ],
  starter: `function productExceptSelf(nums) {
  // write your code here
}`,
  cpp: { file: null, code: `vector<int> productExceptSelf(vector<int>& a) {
    int n = a.size();
    vector<int> out(n, 1);

    int prefix = 1;                     // products to the left
    for (int i = 0; i < n; i++) {
        out[i] = prefix;
        prefix *= a[i];
    }
    int suffix = 1;                     // products to the right
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= suffix;
        suffix *= a[i];
    }
    return out;
}` },
  tests: [
    { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
    { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    { args: [[2, 3]], expected: [3, 2] },
    { args: [[5, 5, 5]], expected: [25, 25, 25] }
  ]
},
{
  id: 9, slug: "contains-duplicate", title: "Contains Duplicate", difficulty: "easy", topics: ["Array", "Hashing"],
  xp: 30, fn: "containsDuplicate",
  statement: `<p>Return <code>true</code> if any value appears at least twice in <code>nums</code>.</p>`,
  examples: [
    { in: "nums = [1,2,3,1]", out: "true" },
    { in: "nums = [1,2,3,4]", out: "false" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵"],
  hints: ["A Set gives O(1) membership tests.", "You can return early as soon as a repeat is found."],
  starter: `function containsDuplicate(nums) {
  // write your code here
}`,
  cpp: { file: null, code: `bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;

    for (int x : nums) {
        if (!seen.insert(x).second) return true;   // insert failed => duplicate
    }
    return false;
}` },
  tests: [
    { args: [[1, 2, 3, 1]], expected: true },
    { args: [[1, 2, 3, 4]], expected: false },
    { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
    { args: [[7]], expected: false }
  ]
},
{
  id: 10, slug: "rotate-array", title: "Rotate Array", difficulty: "medium", topics: ["Array", "Two Pointers"],
  xp: 65, fn: "rotate",
  statement: `<p>Rotate <code>nums</code> to the right by <code>k</code> steps and return the new array.</p>
  <p>Try the reversal trick: reverse the whole array, then reverse the first k and the rest.</p>`,
  examples: [
    { in: "nums = [1,2,3,4,5,6,7], k = 3", out: "[5,6,7,1,2,3,4]" },
    { in: "nums = [1,2], k = 3", out: "[2,1]" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵", "0 ≤ k ≤ 10⁵"],
  hints: ["Normalise k: k = k % n. A rotation by n is the identity.", "Reverse(0,n−1), Reverse(0,k−1), Reverse(k,n−1)."],
  starter: `function rotate(nums, k) {
  // write your code here
}`,
  cpp: { file: null, code: `void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    k %= n;
    reverse(nums.begin(), nums.end());          // whole
    reverse(nums.begin(), nums.begin() + k);    // first k
    reverse(nums.begin() + k, nums.end());      // rest
}` },
  tests: [
    { args: [[1, 2, 3, 4, 5, 6, 7], 3], expected: [5, 6, 7, 1, 2, 3, 4] },
    { args: [[-1, -100, 3, 99], 2], expected: [3, 99, -1, -100] },
    { args: [[1, 2], 3], expected: [2, 1] },
    { args: [[1], 0], expected: [1] }
  ]
},
{
  id: 11, slug: "bubble-sort", title: "Bubble Sort", difficulty: "easy", topics: ["Sorting", "Array"],
  xp: 35, fn: "bubbleSort",
  statement: `<p>Sort <code>nums</code> ascending by implementing bubble sort yourself (no <code>Array.sort</code>).
  Return the sorted array.</p>`,
  examples: [
    { in: "nums = [5,4,1,3,2]", out: "[1,2,3,4,5]" },
    { in: "nums = [3,3,1]", out: "[1,3,3]" }
  ],
  constraints: ["1 ≤ nums.length ≤ 1000"],
  hints: [
    "After pass i, the largest i+1 items are in place — shrink the inner limit by i.",
    "If a pass performs no swap, the array is already sorted: break early."
  ],
  starter: `function bubbleSort(nums) {
  // write your code here
}`,
  cpp: { file: "Sorting/Bubblesort/main.cpp", code: `void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) swap(arr[j], arr[j + 1]);
        }
    }
}` },
  tests: [
    { args: [[5, 4, 1, 3, 2]], expected: [1, 2, 3, 4, 5] },
    { args: [[1, 2, 3]], expected: [1, 2, 3] },
    { args: [[9, -2, 0]], expected: [-2, 0, 9] },
    { args: [[3, 3, 1]], expected: [1, 3, 3] },
    { args: [[2]], expected: [2] }
  ]
},
{
  id: 12, slug: "majority-element", title: "Majority Element", difficulty: "easy", topics: ["Array", "Greedy"],
  xp: 40, fn: "majorityElement",
  statement: `<p>The majority element appears more than ⌊n/2⌋ times. Return it.</p>
  <p>There is a linear-time, constant-space solution — Boyer–Moore voting.</p>`,
  examples: [
    { in: "nums = [3,2,3]", out: "3" },
    { in: "nums = [2,2,1,1,1,2,2]", out: "2" }
  ],
  constraints: ["1 ≤ nums.length ≤ 5·10⁴", "The majority element always exists"],
  hints: [
    "Voting: keep a candidate and a count. Same value → +1, different → −1, zero → replace candidate.",
    "The majority survives every cancellation, so the final candidate is the answer."
  ],
  starter: `function majorityElement(nums) {
  // write your code here
}`,
  cpp: { file: null, code: `int majorityElement(vector<int>& nums) {
    int candidate = nums[0], count = 0;

    for (int x : nums) {
        if (count == 0) candidate = x;
        count += (x == candidate) ? 1 : -1;    // boyer-moore voting
    }
    return candidate;
}` },
  tests: [
    { args: [[3, 2, 3]], expected: 3 },
    { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
    { args: [[1]], expected: 1 },
    { args: [[6, 5, 5]], expected: 5 }
  ]
},
{
  id: 13, slug: "subarray-sum-equals-k", title: "Subarray Sum Equals K", difficulty: "medium", topics: ["Array", "Prefix", "Hashing"],
  xp: 80, fn: "subarraySum",
  statement: `<p>Count the contiguous subarrays of <code>nums</code> whose sum is exactly <code>k</code>.</p>
  <p>Values may be negative, so a sliding window will not work.</p>`,
  examples: [
    { in: "nums = [1,1,1], k = 2", out: "2" },
    { in: "nums = [1,2,3], k = 3", out: "2", note: "[3] and [1,2]" }
  ],
  constraints: ["1 ≤ nums.length ≤ 2·10⁴", "-1000 ≤ nums[i] ≤ 1000"],
  hints: [
    "prefix[j] − prefix[i] = k means prefix[i] = prefix[j] − k.",
    "Store how many times each prefix sum has occurred in a map; seed it with {0: 1}."
  ],
  starter: `function subarraySum(nums, k) {
  // write your code here
}`,
  cpp: { file: null, code: `int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> freq{{0, 1}};   // prefix sum -> count
    int sum = 0, total = 0;

    for (int x : nums) {
        sum += x;
        total += freq[sum - k];             // earlier prefixes that close a window
        freq[sum]++;
    }
    return total;
}` },
  tests: [
    { args: [[1, 1, 1], 2], expected: 2 },
    { args: [[1, 2, 3], 3], expected: 2 },
    { args: [[1, -1, 0], 0], expected: 3 },
    { args: [[0, 0], 0], expected: 3 }
  ]
},
{
  id: 14, slug: "second-largest", title: "Second Largest (Distinct)", difficulty: "easy", topics: ["Array"],
  xp: 25, fn: "secondLargest",
  statement: `<p>Return the second largest <strong>distinct</strong> value in <code>nums</code>, or <code>-1</code> when
  every element is equal.</p>`,
  examples: [
    { in: "nums = [5,4,3]", out: "4" },
    { in: "nums = [10,10,10]", out: "-1" }
  ],
  constraints: ["1 ≤ nums.length ≤ 10⁵"],
  hints: ["Track first and second in one pass, updating second only when the value is strictly smaller."],
  starter: `function secondLargest(nums) {
  // write your code here
}`,
  cpp: { file: null, code: `int secondLargest(vector<int>& a) {
    int first = INT_MIN, second = INT_MIN;

    for (int x : a) {
        if (x > first)       { second = first; first = x; }
        else if (x < first && x > second) second = x;
    }
    return second == INT_MIN ? -1 : second;
}` },
  tests: [
    { args: [[5, 4, 3]], expected: 4 },
    { args: [[10, 10, 10]], expected: -1 },
    { args: [[1, 2]], expected: 1 },
    { args: [[3, 1, 3, 2]], expected: 2 },
    { args: [[1]], expected: -1 }
  ]
},
{
  id: 15, slug: "valid-palindrome", title: "Valid Palindrome", difficulty: "easy", topics: ["String", "Two Pointers"],
  xp: 30, fn: "isPalindrome",
  statement: `<p>Return <code>true</code> if <code>s</code> reads the same forwards and backwards after lowercasing and
  dropping every non-alphanumeric character.</p>`,
  examples: [
    { in: 's = "A man, a plan, a canal: Panama"', out: "true" },
    { in: 's = "race a car"', out: "false" }
  ],
  constraints: ["0 ≤ s.length ≤ 2·10⁵", "s contains printable ASCII"],
  hints: ["Two pointers: skip junk from both ends, then compare characters.", "Careful with the empty / all-junk string — it is a valid palindrome."],
  starter: `function isPalindrome(s) {
  // write your code here
}`,
  cpp: { file: "String/palindrome.cpp", code: `bool isPalindrome(char str[], int n) {
    int st = 0, end = n - 1;

    while (st < end) {
        if (str[st++] != str[end--]) return false;
    }
    return true;
}` },
  tests: [
    { args: ["A man, a plan, a canal: Panama"], expected: true },
    { args: ["race a car"], expected: false },
    { args: [" "], expected: true },
    { args: ["0P"], expected: false },
    { args: ["ab_a"], expected: true }
  ]
},
{
  id: 16, slug: "valid-anagram", title: "Valid Anagram", difficulty: "easy", topics: ["String", "Hashing"],
  xp: 30, fn: "isAnagram",
  statement: `<p>Two strings are anagrams when one is a rearrangement of the other. Return <code>true</code> if
  <code>s</code> and <code>t</code> are anagrams.</p>`,
  examples: [
    { in: 's = "anagram", t = "nagaram"', out: "true" },
    { in: 's = "rat", t = "car"', out: "false" }
  ],
  constraints: ["1 ≤ s.length, t.length ≤ 5·10⁴", "Lowercase English letters"],
  hints: ["Length must match first.", "A 26-slot count array does it in O(n) with O(1) space."],
  starter: `function isAnagram(s, t) {
  // write your code here
}`,
  cpp: { file: "String/ValidAnagram.cpp", code: `bool isAnagram(string s, string t) {
    if (s.length() != t.length()) return false;

    int count[26] = {0};
    for (int i = 0; i < (int)s.length(); i++) count[s[i] - 'a']++;
    for (int i = 0; i < (int)t.length(); i++) {
        if (count[t[i] - 'a'] == 0) return false;
        count[t[i] - 'a']--;
    }
    return true;
}` },
  tests: [
    { args: ["anagram", "nagaram"], expected: true },
    { args: ["rat", "car"], expected: false },
    { args: ["a", "a"], expected: true },
    { args: ["ab", "a"], expected: false },
    { args: ["aacc", "ccac"], expected: false }
  ]
},
{
  id: 17, slug: "to-upper-case", title: "Convert to Upper Case", difficulty: "easy", topics: ["String", "ASCII"],
  xp: 25, fn: "toUpperCase",
  statement: `<p>Upper-case every lowercase letter of <code>word</code> without using
  <code>toUpperCase()</code> — use ASCII arithmetic (<code>ch − 'a' + 'A'</code>).</p>
  <p>Digits, spaces and punctuation stay unchanged.</p>`,
  examples: [
    { in: 'word = "ApPle"', out: '"APPLE"' },
    { in: 'word = "hello world"', out: '"HELLO WORLD"' }
  ],
  constraints: ["0 ≤ word.length ≤ 10⁴"],
  hints: ["Check ch >= 'a' && ch <= 'z' before converting.", "Build the result with an array of chars, then join."],
  starter: `function toUpperCase(word) {
  // write your code here
}`,
  cpp: { file: "String/converttouppercase.cpp", code: `void toUpper(char word[], int n) {
    for (int i = 0; i < n; i++) {
        char ch = word[i];

        if (ch >= 'A' && ch <= 'Z') continue;       // already upper
        else word[i] = ch - 'a' + 'A';              // ascii shift
    }
}` },
  tests: [
    { args: ["ApPle"], expected: "APPLE" },
    { args: ["hello world"], expected: "HELLO WORLD" },
    { args: ["MiXeD123!"], expected: "MIXED123!" },
    { args: [""], expected: "" }
  ]
},
{
  id: 18, slug: "reverse-string", title: "Reverse a String", difficulty: "easy", topics: ["String", "Two Pointers"],
  xp: 25, fn: "reverseString",
  statement: `<p>Return <code>s</code> reversed. Watch out: JavaScript strings are immutable, so swap inside an
  array of characters and join at the end.</p>`,
  examples: [
    { in: 's = "hello"', out: '"olleh"' },
    { in: 's = "Hannah"', out: '"hannaH"' }
  ],
  constraints: ["0 ≤ s.length ≤ 10⁵"],
  hints: ["Split into chars, two-pointer swap, join.", "Return exactly the same characters — case matters."],
  starter: `function reverseString(s) {
  // write your code here
}`,
  cpp: { file: "String/reversearray.cpp", code: `void reverseStr(char str[], int n) {
    int st = 0, end = n - 1;

    while (st < end) {
        swap(str[st], str[end]);
        st++;
        end--;
    }
}` },
  tests: [
    { args: ["hello"], expected: "olleh" },
    { args: ["Hannah"], expected: "hannaH" },
    { args: ["a"], expected: "a" },
    { args: ["ab"], expected: "ba" },
    { args: [""], expected: "" }
  ]
},
{
  id: 19, slug: "first-unique-character", title: "First Unique Character", difficulty: "easy", topics: ["String", "Hashing"],
  xp: 35, fn: "firstUniqChar",
  statement: `<p>Return the index of the first non-repeating character in <code>s</code>, or <code>-1</code> if every
  character repeats.</p>`,
  examples: [
    { in: 's = "leetcode"', out: "0" },
    { in: 's = "loveleetcode"', out: "2" }
  ],
  constraints: ["1 ≤ s.length ≤ 10⁵", "Lowercase English letters"],
  hints: ["Count first, then scan again for the first count of 1.", "One pass for counts + one pass for the answer = O(n)."],
  starter: `function firstUniqChar(s) {
  // write your code here
}`,
  cpp: { file: null, code: `int firstUniqChar(string s) {
    int count[26] = {0};
    for (char c : s) count[c - 'a']++;

    for (int i = 0; i < (int)s.size(); i++)
        if (count[s[i] - 'a'] == 1) return i;

    return -1;
}` },
  tests: [
    { args: ["leetcode"], expected: 0 },
    { args: ["loveleetcode"], expected: 2 },
    { args: ["aabb"], expected: -1 },
    { args: ["z"], expected: 0 }
  ]
},
{
  id: 20, slug: "longest-common-prefix", title: "Longest Common Prefix", difficulty: "easy", topics: ["String"],
  xp: 35, fn: "longestCommonPrefix",
  statement: `<p>Return the longest common prefix shared by every string in <code>strs</code>. Return
  <code>""</code> when there is none.</p>`,
  examples: [
    { in: 'strs = ["flower","flow","flight"]', out: '"fl"' },
    { in: 'strs = ["dog","racecar","car"]', out: '""' }
  ],
  constraints: ["1 ≤ strs.length ≤ 200", "0 ≤ strs[i].length ≤ 200"],
  hints: ["Take the first word as the candidate prefix and shrink it against each other word.", "An empty string in the list forces an empty answer."],
  starter: `function longestCommonPrefix(strs) {
  // write your code here
}`,
  cpp: { file: null, code: `string longestCommonPrefix(vector<string>& strs) {
    string prefix = strs[0];

    for (int i = 1; i < (int)strs.size(); i++) {
        int j = 0;
        while (j < (int)prefix.size() && j < (int)strs[i].size()
               && prefix[j] == strs[i][j]) j++;
        prefix = prefix.substr(0, j);
        if (prefix.empty()) break;
    }
    return prefix;
}` },
  tests: [
    { args: [["flower", "flow", "flight"]], expected: "fl" },
    { args: [["dog", "racecar", "car"]], expected: "" },
    { args: [["a"]], expected: "a" },
    { args: [["", "b"]], expected: "" },
    { args: [["apple", "apple", "apples"]], expected: "apple" }
  ]
},
{
  id: 21, slug: "longest-substring-without-repeating", title: "Longest Substring Without Repeating Characters", difficulty: "medium", topics: ["String", "Sliding Window"],
  xp: 80, fn: "lengthOfLongestSubstring",
  statement: `<p>Return the length of the longest substring of <code>s</code> that has no repeated character.</p>`,
  examples: [
    { in: 's = "abcabcbb"', out: "3", note: '"abc"' },
    { in: 's = "pwwkew"', out: "3", note: '"wke"' }
  ],
  constraints: ["0 ≤ s.length ≤ 5·10⁴"],
  hints: [
    "Slide a window with left and right pointers; store the last seen index of each character.",
    "When the character is inside the window, jump left to lastIndex + 1."
  ],
  starter: `function lengthOfLongestSubstring(s) {
  // write your code here
}`,
  cpp: { file: null, code: `int lengthOfLongestSubstring(string s) {
    unordered_map<char, int> last;      // char -> last index
    int left = 0, best = 0;

    for (int right = 0; right < (int)s.size(); right++) {
        if (last.count(s[right]) && last[s[right]] >= left)
            left = last[s[right]] + 1;  // shrink window

        last[s[right]] = right;
        best = max(best, right - left + 1);
    }
    return best;
}` },
  tests: [
    { args: ["abcabcbb"], expected: 3 },
    { args: ["bbbbb"], expected: 1 },
    { args: ["pwwkew"], expected: 3 },
    { args: [""], expected: 0 },
    { args: ["dvdf"], expected: 3 }
  ]
},
{
  id: 22, slug: "count-vowels-and-consonants", title: "Count Vowels and Consonants", difficulty: "easy", topics: ["String", "ASCII"],
  xp: 25, fn: "countChars",
  statement: `<p>Return <code>[vowels, consonants]</code> for <code>s</code>. Count letters only, case-insensitive,
  and ignore digits, spaces and punctuation.</p>`,
  examples: [
    { in: 's = "Hello World"', out: "[3,7]" },
    { in: 's = "aeiou"', out: "[5,0]" }
  ],
  constraints: ["0 ≤ s.length ≤ 10⁴"],
  hints: ["Lowercase each character, then test a e i o u.", "Only count characters between 'a' and 'z'."],
  starter: `function countChars(s) {
  // write your code here
}`,
  cpp: { file: null, code: `pair<int,int> countChars(string s) {
    int vowels = 0, consonants = 0;

    for (char c : s) {
        if (c >= 'A' && c <= 'Z') c = c - 'A' + 'a';   // to lower

        if (c >= 'a' && c <= 'z') {
            if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') vowels++;
            else consonants++;
        }
    }
    return {vowels, consonants};
}` },
  tests: [
    { args: ["Hello World"], expected: [3, 7] },
    { args: ["aeiou"], expected: [5, 0] },
    { args: ["BCDFG"], expected: [0, 5] },
    { args: [""], expected: [0, 0] },
    { args: ["a1b2!c"], expected: [1, 2] }
  ]
}
);
