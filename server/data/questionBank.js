// Practice questions for the Learning Hub. One topic for each issue category.
// answerIndex is the position (starting at 0) of the correct option.

export const topics = [
  {
    category: "bug",
    title: "Finding bugs and edge cases",
    questions: [
      {
        id: "bug-1",
        question: "A loop is written as: for (int i = 0; i <= arr.length; i++). What is the problem?",
        options: [
          "It runs one time too many and reads past the end of the array",
          "It never runs",
          "It skips the first item",
          "There is no problem",
        ],
        answerIndex: 0,
        explanation: "Array positions go from 0 to length - 1. Using <= makes the loop go one step too far (an off-by-one bug).",
      },
      {
        id: "bug-2",
        question: "In Java, which is the right way to compare the text of two Strings?",
        options: ["a == b", "a.equals(b)", "a = b", "a.compare(b)"],
        answerIndex: 1,
        explanation: "== compares if both variables point to the same object. equals() compares the actual text.",
      },
      {
        id: "bug-3",
        question: "What is an edge case?",
        options: [
          "A very common input",
          "An unusual input such as an empty list, zero, or null",
          "A syntax error",
          "A slow function",
        ],
        answerIndex: 1,
        explanation: "Edge cases are unusual inputs. Many bugs hide there, so always test them.",
      },
    ],
  },
  {
    category: "security",
    title: "Writing safer code",
    questions: [
      {
        id: "security-1",
        question: "How do you protect a database query from SQL injection?",
        options: [
          "Join the user text into the query string",
          "Use parameterized queries (placeholders)",
          "Make the query shorter",
          "Hide the table names",
        ],
        answerIndex: 1,
        explanation: "Placeholders keep user input as plain data, so it can never change the meaning of the query.",
      },
      {
        id: "security-2",
        question: "Where should an API key live?",
        options: [
          "Inside the source code",
          "In an environment variable (like a .env file that is not committed)",
          "In a code comment",
          "In the frontend JavaScript",
        ],
        answerIndex: 1,
        explanation: "Secrets in source code get leaked through GitHub. Environment variables keep them out of the code.",
      },
      {
        id: "security-3",
        question: "Why is eval() on user input dangerous?",
        options: [
          "It is slow",
          "It lets a user run their own code",
          "It uses too much memory",
          "It only works in old browsers",
        ],
        answerIndex: 1,
        explanation: "eval() turns text into running code. If the text comes from a user, they control your program.",
      },
    ],
  },
  {
    category: "performance",
    title: "Faster algorithms",
    questions: [
      {
        id: "performance-1",
        question: "Two loops, one inside the other, both go over n items. What is the usual time complexity?",
        options: ["O(1)", "O(n)", "O(n^2)", "O(log n)"],
        answerIndex: 2,
        explanation: "For each of the n outer steps, the inner loop does n steps, so about n x n = n^2.",
      },
      {
        id: "performance-2",
        question: "You need to check quickly if a value was already seen. Which structure helps most?",
        options: ["A Set (hash set)", "A longer for-loop", "A string", "Sorting every time"],
        answerIndex: 0,
        explanation: "A Set can check membership in about O(1) time, instead of scanning the whole list each time.",
      },
      {
        id: "performance-3",
        question: "What does O(1) mean?",
        options: [
          "The work grows with the input",
          "The work stays about the same however big the input is",
          "The code has one line",
          "The code runs once a day",
        ],
        answerIndex: 1,
        explanation: "O(1) is constant time. The size of the input does not change the amount of work.",
      },
    ],
  },
  {
    category: "readability",
    title: "Cleaner, readable code",
    questions: [
      {
        id: "readability-1",
        question: "Which variable name is the clearest?",
        options: ["x", "data2", "totalPrice", "tp"],
        answerIndex: 2,
        explanation: "A good name tells the reader what the value means, without needing a comment.",
      },
      {
        id: "readability-2",
        question: "In modern JavaScript, why prefer const/let over var?",
        options: [
          "They are block scoped and easier to reason about",
          "var is not allowed",
          "They run faster",
          "They use less memory",
        ],
        answerIndex: 0,
        explanation: "let and const stay inside the block where you create them, which avoids surprising bugs.",
      },
      {
        id: "readability-3",
        question: "A function is 200 lines long and does five jobs. What is a good fix?",
        options: [
          "Add more comments",
          "Split it into smaller functions with one job each",
          "Rename it",
          "Leave it",
        ],
        answerIndex: 1,
        explanation: "Small functions are easier to read, test, and reuse.",
      },
    ],
  },
  {
    category: "best-practice",
    title: "Error handling and best practices",
    questions: [
      {
        id: "best-practice-1",
        question: "What is wrong with an empty catch block?",
        options: [
          "Nothing",
          "Errors disappear silently, so bugs are hard to find",
          "It is slower",
          "It does not compile",
        ],
        answerIndex: 1,
        explanation: "At least log the error or handle it. Silent failures hide real problems.",
      },
      {
        id: "best-practice-2",
        question: "In Python, which is the better way to check for None?",
        options: ["x == None", "x is None", "x = None", "None(x)"],
        answerIndex: 1,
        explanation: "None is a single object, so the identity check (is) is the recommended style.",
      },
      {
        id: "best-practice-3",
        question: "Why remove console.log() calls before shipping?",
        options: [
          "They can leak private data and clutter logs",
          "They break the app",
          "They are not allowed",
          "They slow down the internet",
        ],
        answerIndex: 0,
        explanation: "Debug output can expose sensitive values. Use a proper logger with levels instead.",
      },
    ],
  },
];

export function findTopic(category) {
  return topics.find((t) => t.category === category);
}
