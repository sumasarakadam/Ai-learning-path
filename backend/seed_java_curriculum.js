import { query } from './config/db.js';
import pool from './config/db.js';

const javaFoundationsContent = {
  sections: [
    {
      title: "Introduction to Java",
      icon: "☕",
      concepts: [
        {
          name: "What is Java",
          explanation: "Java is a high-level, class-based, object-oriented programming language designed to have as few implementation dependencies as possible. It follows the principle of 'Write Once, Run Anywhere' (WORA), meaning compiled Java code runs on all platforms that support Java without recompilation. Java is strongly typed, robust, secure, and portable."
        },
        {
          name: "History of Java",
          explanation: "Java was created by James Gosling at Sun Microsystems and released in 1995. It was originally designed for interactive television. The language evolved through versions: Java 1.0 (1996), Java 5 (generics, 2004), Java 8 (lambda expressions, 2014), Java 11 (LTS, 2018), Java 17 (LTS, 2021), and Java 21 (LTS, 2023). Oracle acquired Sun Microsystems in 2010 and now maintains Java."
        },
        {
          name: "Features of Java",
          explanation: "Java has 11 core features:\n1. Simple – Easy to learn, familiar C/C++ syntax\n2. Object-Oriented – Everything is an object, supports OOP principles\n3. Platform Independent – Bytecode runs on any JVM\n4. Secure – No explicit pointers, bytecode verifier, security manager\n5. Robust – Strong memory management, exception handling\n6. Multithreaded – Built-in thread support\n7. Architecture Neutral – .class files run on any architecture\n8. Portable – Same data types across platforms\n9. High Performance – JIT compiler optimizes execution\n10. Distributed – Supports RMI, sockets, URLs\n11. Dynamic – Loads classes dynamically at runtime"
        },
        {
          name: "Java Architecture (JVM, JRE, JDK)",
          explanation: "JDK (Java Development Kit): Complete toolkit for developers — includes JRE + compiler (javac) + debugger + tools. Used to write and compile Java programs.\n\nJRE (Java Runtime Environment): Runtime platform — includes JVM + core libraries. Used to run Java programs without developing.\n\nJVM (Java Virtual Machine): The engine that executes Java bytecode. Performs class loading, bytecode verification, memory management (Heap, Stack, Method Area), and garbage collection. JVM is platform-specific but bytecode is platform-independent."
        },
        {
          name: "Java Program Structure",
          explanation: "Every Java program has this structure:\n\npublic class MyClass {        // Class declaration\n    public static void main(String[] args) {  // Entry point\n        // Your code here\n    }\n}\n\nRules: File name must match the public class name. Every application needs exactly one main() method. Statements end with semicolons. Curly braces define code blocks."
        },
        {
          name: "Compilation and Execution Process",
          explanation: "Java uses a 2-step process:\n\n1. Compilation: javac Hello.java → produces Hello.class (bytecode)\n2. Execution: java Hello → JVM loads Hello.class, interprets/JIT-compiles to native machine code\n\nSource Code (.java) → [javac compiler] → Bytecode (.class) → [JVM] → Machine Code → Output\n\nThe JIT (Just-In-Time) compiler optimizes hot code paths during execution for high performance."
        }
      ]
    },
    {
      title: "Java Setup & Environment",
      icon: "⚙️",
      concepts: [
        {
          name: "Installing JDK",
          explanation: "Steps to install JDK:\n1. Visit https://www.oracle.com/java/technologies/downloads/ or use OpenJDK\n2. Download the installer for your OS (Windows/macOS/Linux)\n3. Run the installer with default settings\n4. Verify: open terminal and run 'java -version' and 'javac -version'\n\nRecommended: Use JDK 17 or 21 (Long Term Support versions) for new projects."
        },
        {
          name: "Setting Environment Variables",
          explanation: "Windows Setup:\n1. Find JDK path: C:\\Program Files\\Java\\jdk-17\n2. Open System Properties → Advanced → Environment Variables\n3. Add JAVA_HOME = C:\\Program Files\\Java\\jdk-17\n4. Append to PATH: %JAVA_HOME%\\bin\n\nVerify in terminal:\n> echo %JAVA_HOME%\n> java -version\n> javac -version\n\nLinux/macOS: Add to ~/.bashrc or ~/.zshrc:\nexport JAVA_HOME=/usr/lib/jvm/java-17\nexport PATH=$PATH:$JAVA_HOME/bin"
        },
        {
          name: "Running Java Programs",
          explanation: "Command Line:\n1. Create Hello.java with your code\n2. Compile: javac Hello.java\n3. Run: java Hello\n\nWith packages:\njavac com/example/Hello.java\njava com.example.Hello\n\nWith classpath:\njavac -cp . Hello.java\njava -cp . Hello\n\nModern: Java 11+ supports running single-file programs directly:\njava Hello.java (no compilation step needed)"
        },
        {
          name: "Using IDEs (VS Code / IntelliJ / Eclipse)",
          explanation: "IntelliJ IDEA (Recommended):\n- Download from jetbrains.com/idea\n- Community Edition is free\n- Auto-detects JDK, provides smart completion, refactoring, debugger\n\nVS Code:\n- Install 'Extension Pack for Java' from Microsoft\n- Supports Maven, Gradle, debugging\n- Lightweight, good for beginners\n\nEclipse:\n- Download Eclipse IDE for Java Developers\n- Classic enterprise IDE\n- Powerful plugin ecosystem\n\nBest practice: Use IntelliJ for professional development, VS Code for quick scripts."
        }
      ]
    },
    {
      title: "Basic Syntax",
      icon: "📝",
      concepts: [
        {
          name: "Java Program Structure",
          explanation: "A Java program is organized into packages, classes, and methods:\n\npackage com.example;      // Optional: organize into packages\nimport java.util.Scanner; // Import external classes\n\npublic class MyProgram {  // Public class (matches filename)\n    // Fields (class-level variables)\n    int count = 0;\n    \n    // Methods\n    public void greet() {\n        System.out.println(\"Hello!\");\n    }\n    \n    // Main entry point\n    public static void main(String[] args) {\n        MyProgram p = new MyProgram();\n        p.greet();\n    }\n}"
        },
        {
          name: "Main Method",
          explanation: "The main() method is the entry point of every Java application:\n\npublic static void main(String[] args)\n\nBreaking it down:\n• public – accessible from anywhere (JVM calls it)\n• static – belongs to class, not an instance (no object needed)\n• void – returns nothing\n• main – the specific name the JVM looks for\n• String[] args – command-line arguments array\n\nExample with args:\npublic static void main(String[] args) {\n    System.out.println(\"Args: \" + args.length);\n    for (String arg : args) {\n        System.out.println(arg);\n    }\n}"
        },
        {
          name: "Comments in Java",
          explanation: "Java supports 3 types of comments:\n\n1. Single-line comment:\n// This is a single-line comment\nint x = 5; // inline comment\n\n2. Multi-line comment:\n/* This is a \n   multi-line comment */\n\n3. Javadoc comment (for documentation):\n/**\n * This method calculates the sum.\n * @param a first number\n * @param b second number\n * @return the sum of a and b\n */\npublic int sum(int a, int b) {\n    return a + b;\n}\n\nBest practice: Use comments to explain WHY, not WHAT. Code should be self-documenting."
        },
        {
          name: "Print Statements (System.out.println)",
          explanation: "Java provides several print methods:\n\n1. println() – prints with newline:\nSystem.out.println(\"Hello, World!\");\nSystem.out.println(42);\nSystem.out.println(3.14);\n\n2. print() – prints WITHOUT newline:\nSystem.out.print(\"Hello \");\nSystem.out.print(\"World\"); // Output: Hello World\n\n3. printf() – formatted output:\nSystem.out.printf(\"Name: %s, Age: %d, Score: %.2f%n\", \"Alice\", 25, 98.5);\n\nFormat specifiers: %s (String), %d (int), %f (float), %c (char), %b (boolean), %n (newline)\n\n4. String.format() – create formatted strings:\nString msg = String.format(\"Hello, %s!\", \"World\");"
        }
      ]
    },
    {
      title: "Variables",
      icon: "📦",
      concepts: [
        {
          name: "What are Variables",
          explanation: "A variable is a named memory location that stores data. In Java, every variable has:\n• A data type (what kind of data it holds)\n• A name (identifier)\n• A value (the actual data)\n• A scope (where in code it's accessible)\n\nJava is statically typed — the type of a variable is fixed at compile time and cannot change. This prevents many runtime errors.\n\nExample: int age = 25;\nHere 'int' is the type, 'age' is the name, and '25' is the value stored in memory."
        },
        {
          name: "Declaring Variables",
          explanation: "Variable declaration syntax: type variableName;\n\nSimple declaration:\nint count;\ndouble salary;\nString name;\nboolean isActive;\n\nDeclaration with initialization:\nint count = 0;\ndouble salary = 75000.50;\nString name = \"Alice\";\nboolean isActive = true;\n\nMultiple declarations:\nint x = 1, y = 2, z = 3;\n\nNaming rules:\n• Must start with letter, $ or _\n• Cannot use Java keywords (int, class, if, etc.)\n• Case-sensitive (age ≠ Age)\n• Convention: camelCase (myVariableName)"
        },
        {
          name: "Variable Initialization",
          explanation: "Initialization assigns an initial value to a variable:\n\nDirect initialization:\nint score = 100;\n\nLater initialization:\nint score;\nscore = 100; // initialized later\n\nImportant rules:\n• Local variables MUST be initialized before use (compiler error)\n• Instance variables get default values: int→0, double→0.0, boolean→false, String→null\n• final variables (constants) can only be assigned once:\n  final double PI = 3.14159;\n\nExample:\npublic void calculate() {\n    int result; // declared but not initialized\n    result = 42; // initialized before use\n    System.out.println(result); // OK\n}"
        },
        {
          name: "Variable Scope",
          explanation: "Scope defines where a variable is accessible:\n\n1. Local Variables – inside a method/block:\nvoid method() {\n    int local = 10; // only accessible inside method\n}\n\n2. Instance Variables – inside a class, outside methods:\npublic class Car {\n    String brand; // accessible throughout the class\n}\n\n3. Class/Static Variables – shared across all instances:\npublic class Counter {\n    static int count = 0; // shared by all Counter objects\n}\n\n4. Block Scope:\nif (true) {\n    int x = 5; // only accessible inside this if block\n}\n// x is NOT accessible here\n\nBest practice: Limit scope to the smallest block needed. Declare variables as close to their usage as possible."
        }
      ]
    },
    {
      title: "Data Types",
      icon: "🗂️",
      concepts: [
        {
          name: "Primitive Data Types – int",
          explanation: "int stores whole numbers (integers).\n\nSize: 32-bit signed integer\nRange: -2,147,483,648 to 2,147,483,647 (about ±2.1 billion)\nDefault value: 0\n\nExamples:\nint age = 25;\nint population = 1_000_000; // underscores for readability (Java 7+)\nint negative = -500;\nint maxVal = Integer.MAX_VALUE; // 2147483647\nint minVal = Integer.MIN_VALUE; // -2147483648\n\nOperations:\nint sum = 10 + 20;     // 30\nint diff = 100 - 45;   // 55\nint product = 6 * 7;   // 42\nint quotient = 17 / 5; // 3 (integer division truncates)\nint remainder = 17 % 5;// 2 (modulus)"
        },
        {
          name: "Primitive Data Types – float & double",
          explanation: "For decimal (floating-point) numbers:\n\nfloat:\n• Size: 32-bit IEEE 754\n• Precision: ~6-7 decimal digits\n• Suffix 'f' required\nfloat price = 9.99f;\nfloat pi = 3.14159f;\n\ndouble (preferred):\n• Size: 64-bit IEEE 754\n• Precision: ~15-16 decimal digits\n• Default for decimal literals\ndouble precise = 3.141592653589793;\ndouble salary = 75_000.50;\n\nImportant: Never use float/double for money! Use BigDecimal:\nBigDecimal amount = new BigDecimal(\"9.99\");\n\nPrecision issue example:\ndouble result = 0.1 + 0.2; // 0.30000000000000004 (not 0.3!)"
        },
        {
          name: "Primitive Data Types – char & boolean",
          explanation: "char – single character:\n• Size: 16-bit Unicode (UTF-16)\n• Range: 0 to 65,535\n• Use single quotes\nchar letter = 'A';\nchar digit = '5';\nchar newline = '\\n'; // escape character\nchar unicode = '\\u0041'; // 'A' in Unicode\n\n// char is numeric — arithmetic works:\nchar ch = 'A';\nSystem.out.println(ch + 1); // prints 66 (not 'B')\nSystem.out.println((char)(ch + 1)); // prints 'B'\n\nboolean – true/false only:\n• Size: 1 bit (stored as int internally)\nboolean isJavaFun = true;\nboolean isHard = false;\nboolean result = (5 > 3); // true\n\n// Used in conditionals:\nif (isJavaFun) {\n    System.out.println(\"Yes, Java is fun!\");\n}"
        },
        {
          name: "Non-Primitive – String, Arrays, Objects",
          explanation: "String:\n• Sequence of characters, immutable object\nString name = \"Alice\";\nString greeting = \"Hello, \" + name; // concatenation\nint len = name.length();             // 5\nString upper = name.toUpperCase();   // \"ALICE\"\nboolean eq = name.equals(\"Alice\");   // true (use equals, not ==)\n\nArrays:\n• Fixed-size collection of same-type elements\nint[] numbers = {1, 2, 3, 4, 5};\nString[] names = new String[3];\nnames[0] = \"Alice\";\nSystem.out.println(numbers.length); // 5\n\nObjects:\n• Instances of classes, stored in heap memory\nScanner sc = new Scanner(System.in);\nArrayList<String> list = new ArrayList<>();\nlist.add(\"Java\");\n\nKey difference: Primitive variables store values directly. Reference variables store the memory address of the object."
        }
      ]
    },
    {
      title: "Operators",
      icon: "🔧",
      concepts: [
        {
          name: "Arithmetic Operators",
          explanation: "Used for mathematical calculations:\n\nint a = 10, b = 3;\n\n+ Addition:       a + b  = 13\n- Subtraction:    a - b  = 7\n* Multiplication: a * b  = 30\n/ Division:       a / b  = 3  (integer division!)\n% Modulus:        a % b  = 1  (remainder)\n\nFloat division:\ndouble result = 10.0 / 3; // 3.3333... (use double for precise division)\n\nString concatenation with +:\nString s = \"Hello\" + \" \" + \"World\"; // \"Hello World\"\nString mixed = \"Age: \" + 25;        // \"Age: 25\" (int auto-converted)\n\nOrder of precedence (BODMAS): *, /, % before +, -\nint x = 2 + 3 * 4; // 14, not 20\nint y = (2 + 3) * 4; // 20"
        },
        {
          name: "Assignment Operators",
          explanation: "Assign values to variables:\n\n= Basic assignment:  int x = 10;\n+= Add and assign:   x += 5;  // x = x + 5  → 15\n-= Subtract:         x -= 3;  // x = x - 3  → 12\n*= Multiply:         x *= 2;  // x = x * 2  → 24\n/= Divide:           x /= 4;  // x = x / 4  → 6\n%= Modulus:          x %= 4;  // x = x % 4  → 2\n\nExample:\nint score = 100;\nscore += 50;  // score is now 150\nscore -= 20;  // score is now 130\nscore *= 2;   // score is now 260\n\nCompound operators are a shorthand and are slightly more efficient than writing x = x + 5."
        },
        {
          name: "Comparison Operators",
          explanation: "Compare two values — always return boolean (true/false):\n\nint a = 10, b = 20;\n\n== Equal to:            a == b  → false\n!= Not equal to:        a != b  → true\n>  Greater than:        a > b   → false\n<  Less than:           a < b   → true\n>= Greater or equal:    a >= 10 → true\n<= Less or equal:       b <= 20 → true\n\nWARNING — == for objects:\nString s1 = new String(\"hello\");\nString s2 = new String(\"hello\");\ns1 == s2;      // FALSE (compares memory addresses)\ns1.equals(s2); // TRUE  (compares content)\n\nAlways use .equals() for String and object comparison!"
        },
        {
          name: "Logical Operators",
          explanation: "Combine multiple boolean conditions:\n\n&& AND: both conditions must be true\n|| OR:  at least one condition must be true\n!  NOT: inverts the boolean\n\nExamples:\nint age = 25;\nboolean hasLicense = true;\n\n// Both must be true:\nif (age >= 18 && hasLicense) {\n    System.out.println(\"Can drive!\");\n}\n\n// At least one true:\nif (age < 13 || age > 65) {\n    System.out.println(\"Special pricing\");\n}\n\n// NOT:\nif (!hasLicense) {\n    System.out.println(\"Get a license first!\");\n}\n\nShort-circuit evaluation:\n• && stops if first is false (no need to evaluate right side)\n• || stops if first is true\nif (obj != null && obj.getValue() > 0) // Safe: won't call getValue() if obj is null"
        },
        {
          name: "Unary Operators",
          explanation: "Operate on a single operand:\n\n+  Unary plus (rarely used): +5\n-  Unary minus (negate):     -5\n++ Increment (add 1)\n-- Decrement (subtract 1)\n!  Logical NOT\n\nPre-increment vs Post-increment:\nint a = 5;\n\nint b = ++a; // Pre: a becomes 6 FIRST, then b = 6\nint c = a++; // Post: c = 6 (current a), then a becomes 7\n\nSystem.out.println(a); // 7\nSystem.out.println(b); // 6\nSystem.out.println(c); // 6\n\nIn loops:\nfor (int i = 0; i < 5; i++) { // i++ is most common\n    System.out.println(i);\n}\n\nBest practice: Avoid complex expressions with ++ to prevent confusion:\nresult = a++ + ++b; // Confusing — break it into steps!"
        },
        {
          name: "Ternary Operator",
          explanation: "The ternary operator is a concise if-else shorthand:\n\nSyntax: condition ? valueIfTrue : valueIfFalse\n\nExample:\nint age = 20;\nString status = (age >= 18) ? \"Adult\" : \"Minor\";\nSystem.out.println(status); // \"Adult\"\n\n// Equivalent if-else:\nString status;\nif (age >= 18) {\n    status = \"Adult\";\n} else {\n    status = \"Minor\";\n}\n\nMore examples:\nint max = (a > b) ? a : b;  // maximum of two numbers\nint abs = (x < 0) ? -x : x; // absolute value\nString grade = (score >= 90) ? \"A\" : (score >= 80) ? \"B\" : \"C\"; // nested (avoid deep nesting)\n\nBest use: Simple, readable expressions. Avoid nesting more than 2 levels deep — use if-else instead for clarity."
        }
      ]
    }
  ]
};

async function seedJavaCurriculum() {
  console.log('--- Seeding Full Java Foundations Curriculum ---');
  try {
    const jsonContent = JSON.stringify(javaFoundationsContent);
    
    // Check if explanation record exists
    const existing = await query(
      `SELECT id FROM content WHERE topic_id = 413 AND material_type = 'explanation'`
    );
    
    if (existing.rows.length > 0) {
      await query(
        `UPDATE content SET content = $1 WHERE topic_id = 413 AND material_type = 'explanation'`,
        [jsonContent]
      );
      console.log('Updated existing content record.');
    } else {
      await query(
        `INSERT INTO content (topic_id, material_type, content) VALUES (413, 'explanation', $1)`,
        [jsonContent]
      );
      console.log('Inserted new content record.');
    }
    
    console.log(`✅ Seeded ${javaFoundationsContent.sections.length} sections with ${javaFoundationsContent.sections.reduce((a, s) => a + s.concepts.length, 0)} concepts!`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

seedJavaCurriculum();
