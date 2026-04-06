import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER, host: process.env.DB_HOST,
  database: process.env.DB_NAME, password: process.env.DB_PASSWORD, port: process.env.DB_PORT,
});


// topic_id 413 = Java Foundations
const quizQuestions = [

  // ─── CONTROL FLOW ─────────────────────────────────────────────────────────
  { difficulty: 'easy', question: 'What does the if statement do in Java?',
    options: JSON.stringify(['Repeats code multiple times','Executes code only if condition is true','Stops program execution','Declares a variable']),
    correct_answer: 'Executes code only if condition is true',
    explanation: 'The if statement checks a boolean condition and executes its block only when the condition is true.' },

  { difficulty: 'easy', question: 'What is the output?\nint x = 5;\nif (x > 3) { System.out.println("A"); } else { System.out.println("B"); }',
    options: JSON.stringify(['A','B','Error','No output']),
    correct_answer: 'A',
    explanation: 'x is 5, which is greater than 3, so the if block executes and prints "A".' },

  { difficulty: 'easy', question: 'Which values does a switch statement in Java support?',
    options: JSON.stringify(['Only int','int, char, String, and enum','Only String','double and float']),
    correct_answer: 'int, char, String, and enum',
    explanation: 'Java switch works with byte, short, int, char, String, and enum types.' },

  { difficulty: 'medium', question: 'What happens when you forget the break statement in a switch case?',
    options: JSON.stringify(['Compile error','Falls through to the next case','Program terminates','Nothing changes']),
    correct_answer: 'Falls through to the next case',
    explanation: 'Without break, Java continues executing the next case block regardless of whether it matches.' },

  { difficulty: 'medium', question: 'What is the output?\nint a = 10;\nif (a > 5) {\n  if (a > 8) { System.out.print("X"); }\n  System.out.print("Y");\n} else { System.out.print("Z"); }',
    options: JSON.stringify(['X','Y','XY','Z']),
    correct_answer: 'XY',
    explanation: 'Both conditions (a>5 and a>8) are true. The inner if prints X, then the outer block also prints Y.' },

  { difficulty: 'medium', question: 'Which operator is used in the ternary expression?\nString s = (x > 0) ? "Positive" : "Non-positive";',
    options: JSON.stringify(['?:','&&','||','::']),
    correct_answer: '?:',
    explanation: 'The ternary operator uses ?: syntax — condition ? valueIfTrue : valueIfFalse.' },

  { difficulty: 'hard', question: 'What is the output of this code?\nint n = 2;\nswitch (n) {\n  case 1: System.out.print("A");\n  case 2: System.out.print("B");\n  case 3: System.out.print("C");\n  default: System.out.print("D");\n}',
    options: JSON.stringify(['B','BCD','ABCD','BC']),
    correct_answer: 'BCD',
    explanation: 'n==2 matches case 2. Since there is no break, it falls through and executes case 3 and default too — printing BCD.' },

  // ─── LOOPS ────────────────────────────────────────────────────────────────
  { difficulty: 'easy', question: 'How many times does this loop execute?\nfor (int i = 0; i < 5; i++) { System.out.print(i); }',
    options: JSON.stringify(['4 times','5 times','6 times','Infinite']),
    correct_answer: '5 times',
    explanation: 'The loop runs for i = 0, 1, 2, 3, 4 — that is 5 iterations (stops when i reaches 5).' },

  { difficulty: 'easy', question: 'Which loop always executes the body at least once?',
    options: JSON.stringify(['for loop','while loop','do-while loop','for-each loop']),
    correct_answer: 'do-while loop',
    explanation: 'The do-while loop checks the condition AFTER executing the body, guaranteeing at least one execution.' },

  { difficulty: 'easy', question: 'What does the break statement do in a loop?',
    options: JSON.stringify(['Skips the current iteration','Exits the loop immediately','Restarts the loop','Goes to the next iteration']),
    correct_answer: 'Exits the loop immediately',
    explanation: 'break terminates the innermost loop immediately and continues with the code after the loop.' },

  { difficulty: 'medium', question: 'What is the output?\nfor (int i = 1; i <= 5; i++) {\n  if (i == 3) continue;\n  System.out.print(i + " ");\n}',
    options: JSON.stringify(['1 2 3 4 5','1 2 4 5','1 2','3 4 5']),
    correct_answer: '1 2 4 5',
    explanation: 'continue skips iteration when i==3, so 3 is not printed. The loop prints 1, 2, 4, 5.' },

  { difficulty: 'medium', question: 'What is the key difference between while and do-while loops?',
    options: JSON.stringify(['while is faster','do-while always executes body at least once','while has no condition','do-while uses different syntax']),
    correct_answer: 'do-while always executes body at least once',
    explanation: 'while checks the condition before execution; do-while checks after, so its body runs at least once even if the condition is initially false.' },

  { difficulty: 'medium', question: 'Which loop type is best for iterating over an ArrayList without needing the index?',
    options: JSON.stringify(['Standard for loop','while loop','do-while loop','Enhanced for-each loop']),
    correct_answer: 'Enhanced for-each loop',
    explanation: 'The for-each loop (for (Type element : collection)) is designed for clean iteration over collections without needing an index.' },

  { difficulty: 'hard', question: 'What is the output?\nint i = 0;\nwhile (i < 3) {\n  System.out.print(i);\n  i++;\n}\ndo {\n  System.out.print(i);\n  i++;\n} while (i < 3);',
    options: JSON.stringify(['0 1 2','0 1 2 3','01203','0123']),
    correct_answer: '0123',
    explanation: 'The while prints 0, 1, 2. After the while, i=3. The do-while body runs once (prints 3), then the condition i<3 is false, so it stops. Total: 0123.' },

  // ─── ARRAYS ───────────────────────────────────────────────────────────────
  { difficulty: 'easy', question: 'What is the index of the first element in a Java array?',
    options: JSON.stringify(['1','0','-1','Depends on size']),
    correct_answer: '0',
    explanation: 'Java arrays are zero-indexed — the first element is always at index 0.' },

  { difficulty: 'easy', question: 'How do you find the number of elements in a Java array named arr?',
    options: JSON.stringify(['arr.size()','arr.length()','arr.length','arr.count()']),
    correct_answer: 'arr.length',
    explanation: 'Arrays use the .length property (not a method). Note: String uses .length() but arrays use .length without parentheses.' },

  { difficulty: 'easy', question: 'What is the default value of an int array element in Java?',
    options: JSON.stringify(['-1','null','0','undefined']),
    correct_answer: '0',
    explanation: 'Numeric array elements are initialized to 0 by default, boolean to false, and object references to null.' },

  { difficulty: 'medium', question: 'What is the output?\nint[] arr = {5, 10, 15, 20};\nSystem.out.println(arr[1] + arr[3]);',
    options: JSON.stringify(['25','30','15','Compile error']),
    correct_answer: '30',
    explanation: 'arr[1] is 10 and arr[3] is 20. 10 + 20 = 30.' },

  { difficulty: 'medium', question: 'Which statement correctly declares and initializes a 2D array in Java?',
    options: JSON.stringify(['int[][] m = {{1,2},{3,4}};','int m[][] = new[2][2];','int[2][2] m;','int m = new int[2,2];']),
    correct_answer: 'int[][] m = {{1,2},{3,4}};',
    explanation: 'The correct 2D array literal syntax is int[][] arr = {{row1elements}, {row2elements}}.' },

  { difficulty: 'medium', question: 'What does Arrays.sort(arr) do to int[] arr = {5, 2, 8, 1}?',
    options: JSON.stringify(['Sorts descending: {8,5,2,1}','Sorts ascending: {1,2,5,8}','Returns a new sorted array','Throws exception']),
    correct_answer: 'Sorts ascending: {1,2,5,8}',
    explanation: 'Arrays.sort() sorts the array in ascending (natural) order in-place. The original array is modified.' },

  { difficulty: 'hard', question: 'What exception is thrown when you access arr[10] on an array of length 5?',
    options: JSON.stringify(['NullPointerException','IndexOutOfBoundsException','ArrayIndexOutOfBoundsException','IllegalArgumentException']),
    correct_answer: 'ArrayIndexOutOfBoundsException',
    explanation: 'Accessing an array with an invalid index throws ArrayIndexOutOfBoundsException at runtime.' },

  // ─── METHODS ──────────────────────────────────────────────────────────────
  { difficulty: 'easy', question: 'What does void mean in a method declaration?',
    options: JSON.stringify(['Method takes no parameters','Method returns nothing','Method is private','Method is static']),
    correct_answer: 'Method returns nothing',
    explanation: 'void is the return type indicating the method does not return any value.' },

  { difficulty: 'easy', question: 'What is method overloading?',
    options: JSON.stringify(['A method calling itself','Multiple methods with same name but different parameters','A method that returns multiple values','Extending a class method']),
    correct_answer: 'Multiple methods with same name but different parameters',
    explanation: 'Method overloading allows multiple methods with the same name but different parameter lists (number or types). Java picks the right one at compile time.' },

  { difficulty: 'easy', question: 'What is the output?\npublic static int square(int n) { return n * n; }\n// Called as:\nSystem.out.println(square(4));',
    options: JSON.stringify(['4','8','16','44']),
    correct_answer: '16',
    explanation: 'square(4) returns 4 * 4 = 16.' },

  { difficulty: 'medium', question: 'What is recursion in Java?',
    options: JSON.stringify(['A loop that counts down','A method that calls itself','A method with no return value','Calling a method from another class']),
    correct_answer: 'A method that calls itself',
    explanation: 'Recursion is when a method calls itself with a smaller input, moving toward a base case that stops the recursion.' },

  { difficulty: 'medium', question: 'What is the output?\npublic static int fact(int n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}\nSystem.out.println(fact(4));',
    options: JSON.stringify(['4','12','24','48']),
    correct_answer: '24',
    explanation: 'fact(4) = 4 × fact(3) = 4 × 3 × fact(2) = 4 × 3 × 2 × 1 = 24.' },

  { difficulty: 'medium', question: 'How does Java pass primitive arguments to methods?',
    options: JSON.stringify(['By reference','By value','By pointer','By address']),
    correct_answer: 'By value',
    explanation: 'Java passes primitives by value — a copy is made. Changes to the parameter inside the method do NOT affect the original variable.' },

  { difficulty: 'hard', question: 'Which of these is valid method overloading?\npublic int add(int a, int b)\npublic ??? add(int x, int y)',
    options: JSON.stringify(['public double add(int a, int b)','public int add(int x, int y)','public int add(double a, int b)','None — cannot overload']),
    correct_answer: 'public int add(double a, int b)',
    explanation: 'Overloading requires different parameter lists. Changing a parameter type (int to double) is valid overloading. Just changing the return type or parameter names is not.' },
];

async function seedQuiz() {
  console.log('--- Seeding Extended Java Quiz Questions ---');
  let added = 0;
  try {
    for (const q of quizQuestions) {
      // Check for duplicate
      const exists = await pool.query(
        `SELECT id FROM quizzes WHERE topic_id = 413 AND question = $1`,
        [q.question]
      );
      if (exists.rows.length > 0) {
        console.log(`  ~ Skipped duplicate: "${q.question.slice(0, 50)}..."`);
        continue;
      }
      await pool.query(
        `INSERT INTO quizzes (topic_id, question, options, correct_answer, explanation, difficulty)
         VALUES (413, $1, $2, $3, $4, $5)`,
        [q.question, q.options, q.correct_answer, q.explanation, q.difficulty]
      );
      added++;
    }
    console.log(`\n✅ Added ${added} new quiz questions (${quizQuestions.length - added} skipped as duplicates)`);
    console.log(`   Easy: ${quizQuestions.filter(q=>q.difficulty==='easy').length} | Medium: ${quizQuestions.filter(q=>q.difficulty==='medium').length} | Hard: ${quizQuestions.filter(q=>q.difficulty==='hard').length}`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

seedQuiz();
