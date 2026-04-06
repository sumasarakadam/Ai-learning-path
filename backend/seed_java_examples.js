import { query } from './config/db.js';
import pool from './config/db.js';

const javaExamples = {
  examples: [
    {
      title: "Hello World – Your First Java Program",
      code: `public class HelloWorld {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`,
      explanation: [
        { line: "public class HelloWorld", desc: "Declares a public class named HelloWorld. The filename must be HelloWorld.java." },
        { line: "public static void main(String[] args)", desc: "The entry point. JVM calls this method first. 'static' means no object needed; 'void' means no return value; 'args' holds command-line arguments." },
        { line: 'System.out.println("Hello, World!");', desc: "Prints the text to the console followed by a newline. System = class, out = output stream, println = method." }
      ],
      output: "Hello, World!",
      keyPoints: [
        "Java is case-sensitive: class ≠ Class",
        "Every statement ends with a semicolon ;",
        "The class name must match the filename exactly",
        "main() is mandatory for standalone applications"
      ]
    },
    {
      title: "Variables and Data Types",
      code: `public class DataTypes {\n    public static void main(String[] args) {\n        int age = 25;\n        double salary = 75000.50;\n        char grade = 'A';\n        boolean isActive = true;\n        String name = "Alice";\n\n        System.out.println("Name: " + name);\n        System.out.println("Age: " + age);\n        System.out.println("Salary: " + salary);\n        System.out.println("Grade: " + grade);\n        System.out.println("Active: " + isActive);\n    }\n}`,
      explanation: [
        { line: "int age = 25;", desc: "Integer type — stores whole numbers. Range: -2,147,483,648 to 2,147,483,647. No decimal points." },
        { line: "double salary = 75000.50;", desc: "64-bit floating point — stores decimal numbers with high precision (~15 digits). Preferred over float." },
        { line: "char grade = 'A';", desc: "Single character — uses single quotes. Internally stores the Unicode number (65 for 'A')." },
        { line: "boolean isActive = true;", desc: "Boolean can only be true or false. Used in conditions and flags." },
        { line: 'String name = "Alice";', desc: "String is a class (not a primitive). Uses double quotes. Immutable — once created, cannot change." }
      ],
      output: "Name: Alice\nAge: 25\nSalary: 75000.5\nGrade: A\nActive: true",
      keyPoints: [
        "Primitive types: int, double, float, char, boolean, byte, short, long",
        "String is a reference type (object), not a primitive",
        "Use single quotes '' for char, double quotes \"\" for String",
        "int/long for whole numbers, double for decimals"
      ]
    },
    {
      title: "Arithmetic and Operators",
      code: `public class Operators {\n    public static void main(String[] args) {\n        int a = 15, b = 4;\n\n        System.out.println("Add:      " + (a + b));\n        System.out.println("Subtract: " + (a - b));\n        System.out.println("Multiply: " + (a * b));\n        System.out.println("Divide:   " + (a / b));   // Integer division!\n        System.out.println("Modulus:  " + (a % b));\n\n        // Floating-point division\n        System.out.println("Float Div: " + ((double) a / b));\n\n        // Ternary operator\n        String result = (a > b) ? "a is bigger" : "b is bigger";\n        System.out.println(result);\n    }\n}`,
      explanation: [
        { line: "int a = 15, b = 4;", desc: "Declares two int variables in one line with initial values." },
        { line: "(a / b)", desc: "Integer division! 15 / 4 = 3 (not 3.75). Java truncates the decimal when both operands are int." },
        { line: "(a % b)", desc: "Modulus (remainder). 15 % 4 = 3 because 15 = (4 × 3) + 3." },
        { line: "(double) a / b", desc: "Casting — converts 'a' to double before dividing, so the result is 3.75 instead of 3." },
        { line: "(a > b) ? \"a is bigger\" : \"b is bigger\"", desc: "Ternary operator: condition ? valueIfTrue : valueIfFalse. Compact alternative to if-else." }
      ],
      output: "Add:      19\nSubtract: 11\nMultiply: 60\nDivide:   3\nModulus:  3\nFloat Div: 3.75\na is bigger",
      keyPoints: [
        "Integer division truncates decimals — 7/2 = 3, not 3.5",
        "Use (double) cast or 7.0/2 to get decimal result",
        "% gives the remainder, useful for even/odd checks: n % 2 == 0",
        "Ternary is shorthand — use for simple conditions only"
      ]
    },
    {
      title: "Control Flow – if / else / switch",
      code: `public class ControlFlow {\n    public static void main(String[] args) {\n        int score = 85;\n\n        // if-else chain\n        if (score >= 90) {\n            System.out.println("Grade: A");\n        } else if (score >= 80) {\n            System.out.println("Grade: B");\n        } else if (score >= 70) {\n            System.out.println("Grade: C");\n        } else {\n            System.out.println("Grade: F");\n        }\n\n        // switch statement\n        int day = 3;\n        switch (day) {\n            case 1: System.out.println("Monday"); break;\n            case 2: System.out.println("Tuesday"); break;\n            case 3: System.out.println("Wednesday"); break;\n            default: System.out.println("Other day");\n        }\n    }\n}`,
      explanation: [
        { line: "if (score >= 90)", desc: "Checks if score is 90 or more. Only the first matching condition block executes." },
        { line: "} else if (score >= 80) {", desc: "Only evaluated if the first if was false. Checks 80 ≤ score < 90." },
        { line: "} else {", desc: "Default fallback — executes when no previous condition matched." },
        { line: "switch (day)", desc: "Evaluates 'day' and jumps to the matching case. Cleaner than multiple if-else for fixed values." },
        { line: "break;", desc: "Exits the switch block. Without break, Java 'falls through' to the next case (common bug)." },
        { line: "default:", desc: "Runs if no case matches — equivalent to the else clause." }
      ],
      output: "Grade: B\nWednesday",
      keyPoints: [
        "Only ONE if-else branch executes — the first matching one",
        "switch works with int, char, String, and enums",
        "Always add break; in switch or use Java 14+ arrow syntax: case 1 -> 'Monday'",
        "Use switch for 3+ discrete values; use if-else for range checks"
      ]
    },
    {
      title: "Loops – for, while, do-while",
      code: `public class Loops {\n    public static void main(String[] args) {\n        // for loop\n        System.out.println("--- For Loop ---");\n        for (int i = 1; i <= 5; i++) {\n            System.out.print(i + " ");\n        }\n\n        // while loop\n        System.out.println("\\n--- While Loop ---");\n        int n = 1;\n        while (n <= 5) {\n            System.out.print(n + " ");\n            n++;\n        }\n\n        // do-while loop\n        System.out.println("\\n--- Do-While ---");\n        int x = 1;\n        do {\n            System.out.print(x + " ");\n            x++;\n        } while (x <= 5);\n\n        // Enhanced for loop (for-each)\n        System.out.println("\\n--- For-Each ---");\n        int[] nums = {10, 20, 30, 40, 50};\n        for (int num : nums) {\n            System.out.print(num + " ");\n        }\n    }\n}`,
      explanation: [
        { line: "for (int i = 1; i <= 5; i++)", desc: "Three parts: init (int i=1), condition (i<=5), update (i++). Runs while condition is true." },
        { line: "while (n <= 5)", desc: "Checks condition BEFORE each iteration. If condition is false initially, the body never runs." },
        { line: "do { ... } while (x <= 5);", desc: "Checks condition AFTER each iteration. The body runs at least once, even if condition is false." },
        { line: "for (int num : nums)", desc: "Enhanced for-each loop — iterates over each element of an array or collection without an index." },
        { line: "System.out.print(i + \" \")", desc: "print() (not println) prints without a newline — keeps output on the same line." }
      ],
      output: "--- For Loop ---\n1 2 3 4 5 \n--- While Loop ---\n1 2 3 4 5 \n--- Do-While ---\n1 2 3 4 5 \n--- For-Each ---\n10 20 30 40 50",
      keyPoints: [
        "for = use when you know the number of iterations",
        "while = use when iterations depend on a condition",
        "do-while = use when the body must run at least once",
        "for-each = use for arrays/collections when you don't need the index",
        "Use break to exit a loop early; continue to skip the current iteration"
      ]
    }
  ]
};

async function seedExamples() {
  console.log('--- Seeding Java Foundations Code Examples ---');
  try {
    const jsonContent = JSON.stringify(javaExamples);
    const existing = await query(`SELECT id FROM content WHERE topic_id = 413 AND material_type = 'examples'`);
    if (existing.rows.length > 0) {
      await query(`UPDATE content SET content = $1 WHERE topic_id = 413 AND material_type = 'examples'`, [jsonContent]);
    } else {
      await query(`INSERT INTO content (topic_id, material_type, content) VALUES (413, 'examples', $1)`, [jsonContent]);
    }
    console.log(`✅ Seeded ${javaExamples.examples.length} professional code examples!`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

seedExamples();
