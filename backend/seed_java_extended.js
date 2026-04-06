import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const newSections = [
  {
    title: "Control Flow – if / else / switch",
    icon: "🔀",
    concepts: [
      {
        name: "if Statement",
        explanation: "The if statement executes a block of code only when a condition is true.\n\nSyntax:\nif (condition) {\n    // executes only if condition is true\n}\n\nExample:\nint age = 20;\nif (age >= 18) {\n    System.out.println(\"You are an adult.\");\n}\n\nThe condition must be a boolean expression (returns true or false).\nCommon conditions: comparisons (>, <, ==, !=), method calls (isEmpty()), boolean variables.\n\nImportant: if without braces {} executes only the NEXT single statement:\nif (age >= 18)\n    System.out.println(\"Adult\"); // only this line\n    System.out.println(\"Always runs\"); // NOT part of if!"
      },
      {
        name: "if-else Statement",
        explanation: "The if-else provides an alternative block when the condition is false.\n\nSyntax:\nif (condition) {\n    // runs when condition is TRUE\n} else {\n    // runs when condition is FALSE\n}\n\nExample:\nint score = 65;\nif (score >= 50) {\n    System.out.println(\"Pass\");\n} else {\n    System.out.println(\"Fail\");\n}\n// Output: Pass\n\nif-else if-else chain (multiple conditions):\nif (score >= 90) {\n    System.out.println(\"A Grade\");\n} else if (score >= 80) {\n    System.out.println(\"B Grade\");\n} else if (score >= 70) {\n    System.out.println(\"C Grade\");\n} else if (score >= 50) {\n    System.out.println(\"D Grade\");\n} else {\n    System.out.println(\"Fail\");\n}\n\nOnly ONE branch executes — the first matching condition wins."
      },
      {
        name: "switch Statement",
        explanation: "switch evaluates an expression and jumps to the matching case label.\n\nSyntax:\nswitch (expression) {\n    case value1:\n        // code\n        break;\n    case value2:\n        // code\n        break;\n    default:\n        // runs if no case matches\n}\n\nExample:\nint day = 3;\nswitch (day) {\n    case 1: System.out.println(\"Monday\");    break;\n    case 2: System.out.println(\"Tuesday\");   break;\n    case 3: System.out.println(\"Wednesday\"); break;\n    case 4: System.out.println(\"Thursday\");  break;\n    case 5: System.out.println(\"Friday\");    break;\n    default: System.out.println(\"Weekend\");\n}\n// Output: Wednesday\n\nWorks with: int, char, String, enum, byte, short\nWARNING: Without break, Java 'falls through' to the next case!\n\nJava 14+ arrow switch (no break needed):\nString result = switch (day) {\n    case 1 -> \"Monday\";\n    case 2 -> \"Tuesday\";\n    default -> \"Other\";\n};"
      },
      {
        name: "Nested if and Conditional Best Practices",
        explanation: "Nested if — an if inside another if:\nint age = 25;\nboolean hasID = true;\n\nif (age >= 18) {\n    if (hasID) {\n        System.out.println(\"Entry allowed\");\n    } else {\n        System.out.println(\"ID required\");\n    }\n} else {\n    System.out.println(\"Under 18 - denied\");\n}\n\nBest Practices:\n1. Prefer early return / guard clauses to reduce nesting:\n   // Instead of:\n   if (user != null) { if (user.isActive()) { ... } }\n   // Use:\n   if (user == null) return;\n   if (!user.isActive()) return;\n   // main logic here\n\n2. Use switch for 3+ discrete values\n3. Use ternary for simple single-value conditions\n4. Always use braces {} even for single-line bodies\n5. Limit nesting to 3 levels max"
      }
    ]
  },
  {
    title: "Loops",
    icon: "🔁",
    concepts: [
      {
        name: "for Loop",
        explanation: "The for loop repeats code a known number of times.\n\nSyntax:\nfor (initialization; condition; update) {\n    // body\n}\n\nThree parts:\n• initialization – runs once before the loop (int i = 0)\n• condition – checked before each iteration; loop stops when false\n• update – runs after each iteration (i++)\n\nExamples:\n// Print 1 to 5\nfor (int i = 1; i <= 5; i++) {\n    System.out.print(i + \" \"); // 1 2 3 4 5\n}\n\n// Count down\nfor (int i = 10; i >= 1; i--) {\n    System.out.print(i + \" \"); // 10 9 8 7...\n}\n\n// Step by 2\nfor (int i = 0; i <= 10; i += 2) {\n    System.out.print(i + \" \"); // 0 2 4 6 8 10\n}\n\n// Nested for loops (multiplication table)\nfor (int i = 1; i <= 3; i++) {\n    for (int j = 1; j <= 3; j++) {\n        System.out.print(i * j + \" \");\n    }\n    System.out.println();\n}"
      },
      {
        name: "while Loop",
        explanation: "The while loop repeats as long as a condition is true. Best when the number of iterations is unknown.\n\nSyntax:\nwhile (condition) {\n    // body\n    // must modify condition to avoid infinite loop!\n}\n\nExamples:\n// Print 1 to 5\nint i = 1;\nwhile (i <= 5) {\n    System.out.print(i + \" \");\n    i++; // IMPORTANT: must update or loop never ends!\n}\n\n// User input validation\nScanner sc = new Scanner(System.in);\nint num = sc.nextInt();\nwhile (num < 1 || num > 100) {\n    System.out.println(\"Enter 1-100:\");\n    num = sc.nextInt();\n}\n\n// Sum until condition\nint sum = 0, n = 1;\nwhile (n <= 100) {\n    sum += n;\n    n++;\n}\nSystem.out.println(\"Sum 1-100: \" + sum); // 5050\n\nINFINITE LOOP — runs forever (usually a bug):\nwhile (true) {\n    // use break to exit\n}"
      },
      {
        name: "do-while Loop",
        explanation: "The do-while loop executes the body at least once, then checks the condition.\n\nSyntax:\ndo {\n    // body — runs at MINIMUM once\n} while (condition);\n\nKey difference from while:\n• while: checks condition BEFORE first execution\n• do-while: checks condition AFTER first execution\n\nExample:\nint i = 1;\ndo {\n    System.out.print(i + \" \");\n    i++;\n} while (i <= 5);\n// Output: 1 2 3 4 5\n\n// Runs even when condition is false:\nint x = 10;\ndo {\n    System.out.println(\"This runs once\"); // prints even though x>5\n} while (x < 5);\n\n// Practical: Menu-driven program\nint choice;\ndo {\n    System.out.println(\"1. Play  2. Quit\");\n    choice = scanner.nextInt();\n    processChoice(choice);\n} while (choice != 2);"
      },
      {
        name: "Enhanced for Loop (for-each)",
        explanation: "The for-each loop iterates over arrays and collections without needing an index.\n\nSyntax:\nfor (type element : collection) {\n    // use element\n}\n\nWith arrays:\nint[] numbers = {10, 20, 30, 40, 50};\nfor (int num : numbers) {\n    System.out.print(num + \" \");\n}\n// Output: 10 20 30 40 50\n\nWith ArrayList:\nimport java.util.ArrayList;\nArrayList<String> fruits = new ArrayList<>();\nfruits.add(\"Apple\");\nfruits.add(\"Banana\");\nfruits.add(\"Cherry\");\nfor (String fruit : fruits) {\n    System.out.println(fruit);\n}\n\nLimitations (compared to regular for):\n• Cannot modify elements (for arrays)\n• Cannot access the index directly\n• Cannot iterate in reverse\n\nUse regular for when you need the index; use for-each for cleaner read-only iteration."
      },
      {
        name: "break and continue",
        explanation: "break – exits the loop immediately.\ncontinue – skips the rest of the current iteration and goes to the next.\n\nbreak example:\n// Find first number divisible by 7\nfor (int i = 1; i <= 100; i++) {\n    if (i % 7 == 0) {\n        System.out.println(\"First: \" + i); // 7\n        break; // exit loop immediately\n    }\n}\n\ncontinue example:\n// Print only odd numbers\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 0) continue; // skip even\n    System.out.print(i + \" \"); // 1 3 5 7 9\n}\n\nboth together:\nfor (int i = 0; i < 10; i++) {\n    if (i == 3) continue; // skip 3\n    if (i == 7) break;    // stop at 7\n    System.out.print(i + \" \"); // 0 1 2 4 5 6\n}\n\nLabeled break (nested loops):\nouter:\nfor (int i = 0; i < 3; i++) {\n    for (int j = 0; j < 3; j++) {\n        if (j == 1) break outer; // exits BOTH loops\n    }\n}"
      }
    ]
  },
  {
    title: "Arrays",
    icon: "📊",
    concepts: [
      {
        name: "What are Arrays",
        explanation: "An array is a fixed-size, ordered collection of elements of the same data type.\n\nKey properties:\n• Fixed size — cannot grow or shrink after creation\n• Zero-indexed — first element is at index 0\n• Same type — all elements must be the same type\n• Stored in contiguous memory — fast access by index\n\nDeclare and create:\nint[] numbers = new int[5];        // 5 integers, default value 0\nString[] names = new String[3];   // 3 strings, default value null\n\nDeclare with values (array literal):\nint[] primes = {2, 3, 5, 7, 11};\nString[] days = {\"Mon\", \"Tue\", \"Wed\"};\n\nAccess elements:\nSystem.out.println(primes[0]); // 2 (first)\nSystem.out.println(primes[4]); // 11 (last)\n\nArray length:\nSystem.out.println(primes.length); // 5 (NOT .length())\n\nModify:\nprimes[0] = 1; // replace first element"
      },
      {
        name: "Array Operations",
        explanation: "Iterating arrays:\n// Using regular for (with index access)\nint[] scores = {85, 92, 78, 90, 88};\nfor (int i = 0; i < scores.length; i++) {\n    System.out.println(\"Score \" + i + \": \" + scores[i]);\n}\n\n// Using for-each (simpler, no index needed)\nfor (int score : scores) {\n    System.out.println(score);\n}\n\nCommon Operations:\n// Find maximum\nint max = scores[0];\nfor (int s : scores) {\n    if (s > max) max = s;\n}\n\n// Calculate sum and average\nint sum = 0;\nfor (int s : scores) sum += s;\ndouble avg = (double) sum / scores.length;\n\n// Sort array (built-in)\nimport java.util.Arrays;\nArrays.sort(scores); // sorts in ascending order\n\n// Print all elements nicely\nSystem.out.println(Arrays.toString(scores)); // [78, 85, 88, 90, 92]\n\n// Search in sorted array\nint idx = Arrays.binarySearch(scores, 90); // index of 90\n\n// Copy array\nint[] copy = Arrays.copyOf(scores, scores.length);"
      },
      {
        name: "2D Arrays (Multi-dimensional)",
        explanation: "A 2D array is an array of arrays — like a table with rows and columns.\n\nDeclaration:\nint[][] matrix = new int[3][4]; // 3 rows, 4 columns\n\nWith initializer:\nint[][] grid = {\n    {1, 2, 3},\n    {4, 5, 6},\n    {7, 8, 9}\n};\n\nAccess elements:\nSystem.out.println(grid[0][0]); // 1 (row 0, col 0)\nSystem.out.println(grid[1][2]); // 6 (row 1, col 2)\nSystem.out.println(grid[2][2]); // 9 (row 2, col 2)\n\nIterate with nested loops:\nfor (int row = 0; row < grid.length; row++) {\n    for (int col = 0; col < grid[row].length; col++) {\n        System.out.print(grid[row][col] + \" \");\n    }\n    System.out.println();\n}\n// Output:\n// 1 2 3\n// 4 5 6\n// 7 8 9\n\nPrint:\nSystem.out.println(Arrays.deepToString(grid));\n// [[1, 2, 3], [4, 5, 6], [7, 8, 9]]"
      },
      {
        name: "Array vs ArrayList",
        explanation: "Array and ArrayList are both used to store elements, but have key differences:\n\nArray:\n• Fixed size — cannot add/remove\n• Can store primitives (int, double, etc.)\n• Faster (direct memory access)\n• Syntax: int[] arr = new int[5];\n\nArrayList:\n• Dynamic size — grows/shrinks automatically\n• Can only store objects (Integer, String, etc.)\n• Slightly slower (boxing overhead)\n• More methods: add(), remove(), contains(), size()\n\nArrayList example:\nimport java.util.ArrayList;\nArrayList<String> list = new ArrayList<>();\nlist.add(\"Java\");\nlist.add(\"Python\");\nlist.add(\"C++\");\nlist.remove(\"Python\");\nSystem.out.println(list.size());      // 2\nSystem.out.println(list.contains(\"Java\")); // true\nfor (String lang : list) {\n    System.out.println(lang);\n}\n\nRule of thumb:\n• Use Array when size is fixed and performance matters\n• Use ArrayList when size changes at runtime"
      }
    ]
  },
  {
    title: "Methods",
    icon: "⚡",
    concepts: [
      {
        name: "Defining and Calling Methods",
        explanation: "A method is a reusable block of code that performs a specific task.\n\nSyntax:\naccessModifier returnType methodName(parameterList) {\n    // method body\n    return value; // if returnType is not void\n}\n\nExample 1 — void method (no return):\npublic static void greet(String name) {\n    System.out.println(\"Hello, \" + name + \"!\");\n}\n// Call:\ngreet(\"Alice\"); // Hello, Alice!\ngreet(\"Bob\");   // Hello, Bob!\n\nExample 2 — method with return value:\npublic static int add(int a, int b) {\n    return a + b;\n}\n// Call:\nint result = add(5, 3); // result = 8\nSystem.out.println(add(10, 20)); // 30\n\nExample 3 — boolean method:\npublic static boolean isEven(int num) {\n    return num % 2 == 0;\n}\n// Call:\nif (isEven(4)) {\n    System.out.println(\"Even!\"); // prints this\n}\n\nBenefits of methods:\n• Code reuse — write once, call many times\n• Readability — meaningful method names\n• Maintainability — fix bugs in one place"
      },
      {
        name: "Parameters and Arguments",
        explanation: "Parameters are the variables listed in the method definition.\nArguments are the actual values passed when calling the method.\n\nBasic parameters:\npublic static double area(double length, double width) {\n    return length * width;\n}\ndouble a = area(5.0, 3.0); // 5.0 and 3.0 are arguments\n\nMultiple parameters:\npublic static void printInfo(String name, int age, boolean active) {\n    System.out.printf(\"%s | Age: %d | Active: %b%n\", name, age, active);\n}\nprintInfo(\"Alice\", 25, true);\n\nVarargs (variable number of arguments):\npublic static int sum(int... numbers) {\n    int total = 0;\n    for (int n : numbers) total += n;\n    return total;\n}\nsum(1, 2);          // 3\nsum(1, 2, 3, 4, 5); // 15\n\nPassing arrays:\npublic static double average(double[] values) {\n    double sum = 0;\n    for (double v : values) sum += v;\n    return sum / values.length;\n}\ndouble[] scores = {90, 85, 92, 78};\nSystem.out.println(average(scores)); // 86.25\n\nJava passes primitives by VALUE — changing the parameter does not affect the original."
      },
      {
        name: "Return Types",
        explanation: "The return type specifies what type of value the method gives back.\n\nvoid — returns nothing:\npublic static void printLine() {\n    System.out.println(\"===========\");\n}\n\nPrimitive return types:\npublic static int max(int a, int b) {\n    return (a > b) ? a : b;\n}\n\npublic static double hypotenuse(double a, double b) {\n    return Math.sqrt(a * a + b * b);\n}\n\npublic static boolean isPrime(int n) {\n    if (n < 2) return false;\n    for (int i = 2; i <= Math.sqrt(n); i++) {\n        if (n % i == 0) return false;\n    }\n    return true;\n}\n\nString return:\npublic static String greet(String name) {\n    return \"Hello, \" + name + \"!\";\n}\n\nArray return:\npublic static int[] generateSequence(int n) {\n    int[] seq = new int[n];\n    for (int i = 0; i < n; i++) seq[i] = i + 1;\n    return seq;\n}\nint[] nums = generateSequence(5); // [1,2,3,4,5]\n\nMultiple return paths:\npublic static String grade(int score) {\n    if (score >= 90) return \"A\";\n    if (score >= 80) return \"B\";\n    if (score >= 70) return \"C\";\n    return \"F\";\n}"
      },
      {
        name: "Method Overloading",
        explanation: "Method overloading allows multiple methods with the same name but different parameter lists.\nJava decides which method to call based on the arguments at compile time.\n\nExample:\npublic class Calculator {\n    // add two ints\n    public static int add(int a, int b) {\n        return a + b;\n    }\n    \n    // add three ints\n    public static int add(int a, int b, int c) {\n        return a + b + c;\n    }\n    \n    // add two doubles\n    public static double add(double a, double b) {\n        return a + b;\n    }\n    \n    // add a String\n    public static String add(String a, String b) {\n        return a + b;\n    }\n}\n\n// Calls:\nadd(5, 3);          // calls int version → 8\nadd(5, 3, 2);       // calls 3-param version → 10\nadd(5.5, 3.2);      // calls double version → 8.7\nadd(\"Hi\", \" World\"); // calls String version → \"Hi World\"\n\nRules for overloading:\n• Different number of parameters, OR\n• Different parameter types, OR\n• Different parameter order (types)\n• Return type ALONE is NOT enough to overload"
      },
      {
        name: "Recursion",
        explanation: "Recursion is when a method calls itself to solve a smaller version of the same problem.\n\nEvery recursive method needs:\n1. Base case — condition to stop recursion\n2. Recursive case — call itself with smaller input\n\nExample 1 — Factorial:\npublic static int factorial(int n) {\n    if (n == 0 || n == 1) return 1; // base case\n    return n * factorial(n - 1);   // recursive case\n}\n// factorial(5) = 5 * factorial(4)\n//              = 5 * 4 * factorial(3)\n//              = 5 * 4 * 3 * 2 * 1 = 120\n\nExample 2 — Fibonacci:\npublic static int fib(int n) {\n    if (n <= 1) return n; // base cases: fib(0)=0, fib(1)=1\n    return fib(n - 1) + fib(n - 2);\n}\n// fib(5) → 5, fib(10) → 55\n\nExample 3 — Sum of digits:\npublic static int sumDigits(int n) {\n    if (n == 0) return 0;\n    return (n % 10) + sumDigits(n / 10);\n}\n// sumDigits(123) = 3 + sumDigits(12)\n//               = 3 + 2 + sumDigits(1)\n//               = 3 + 2 + 1 = 6\n\nCaution: Without a proper base case, recursion causes StackOverflowError!"
      }
    ]
  }
];

async function seedExtendedCurriculum() {
  console.log('--- Seeding Extended Java Curriculum ---');
  try {
    // Fetch existing explanation content for topic 413
    const existing = await pool.query(
      `SELECT content FROM content WHERE topic_id = 413 AND material_type = 'explanation'`
    );

    let curriculum = { sections: [] };
    if (existing.rows.length > 0) {
      try {
        curriculum = JSON.parse(existing.rows[0].content);
      } catch (e) {
        console.log('Could not parse existing content, starting fresh.');
      }
    }

    // Append new sections (avoid duplicates by title)
    const existingTitles = curriculum.sections.map(s => s.title);
    let added = 0;
    for (const section of newSections) {
      if (!existingTitles.includes(section.title)) {
        curriculum.sections.push(section);
        added++;
        console.log(`  + Added section: "${section.title}" (${section.concepts.length} concepts)`);
      } else {
        console.log(`  ~ Skipped duplicate: "${section.title}"`);
      }
    }

    const jsonContent = JSON.stringify(curriculum);

    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE content SET content = $1 WHERE topic_id = 413 AND material_type = 'explanation'`,
        [jsonContent]
      );
    } else {
      await pool.query(
        `INSERT INTO content (topic_id, material_type, content) VALUES (413, 'explanation', $1)`,
        [jsonContent]
      );
    }

    const total = curriculum.sections.reduce((a, s) => a + s.concepts.length, 0);
    console.log(`\n✅ Done! ${curriculum.sections.length} sections, ${total} concepts total (${added} new sections added)`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

seedExtendedCurriculum();
