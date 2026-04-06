import { query } from './config/db.js';
import pool from './config/db.js';
import dotenv from 'dotenv';
dotenv.config();

const professionalContent = [
  // --- PYTHON ---
  {
    topic_id: 410, // Python Foundations
    explanation: `• Introduction to Python Architecture
• Variables: Dynamic Typing and Memory Allocation
• Primitive Data Types: Strings, Integers, Floats, Booleans
• Control Flow: Advanced conditional logic and Loop optimization
• Basic I/O: Handling user input and formatted strings`,
    examples: `// Dynamic Typing
x = 10
x = "Now I am a string"

// Formatting
name = "Dev"
print(f"Professional greeting: {name}")`,
    exercises: `Define a variable of each primitive type and print their 'type()'.
Write a loop that skips even numbers using 'continue'.
Use f-strings to display a shopping cart total with 2 decimal places.`
  },
  {
    topic_id: 411, // Core Python Development
    explanation: `• Data Structures: Lists, Tuples, Sets, and Dictionaries
• Functional Programming: Map, Filter, Reduce and Lambda expressions
• List Comprehensions: Semantic and performance benefits
• Module Management: virtualenv, pip, and requirements.txt
• File I/O: Context managers and large file processing`,
    examples: `// List Comprehension
squares = [x**2 for x in range(10) if x % 2 == 0]

// Lambda
increment = lambda x: x + 1`,
    exercises: `Convert a list of names to uppercase using 'map' and 'lambda'.
Read a CSV file and store the data in a list of dictionaries.
Create a dictionary comprehension that filters keys based on value length.`
  },
  {
    topic_id: 412, // Advanced Python Mastery
    explanation: `• Object-Oriented Design: Inheritance, Mixins, and Abstract Base Classes (ABC)
• Metaprogramming: Decorators, Context Managers (custom), and Generators
• Concurrency: Threading vs multiprocessing vs asyncio
• Testing: Unit tests and Mocking with pytest
• Performance: Profile analysis and C-extensions`,
    examples: `// Decorator
def log_exec(func):
    def wrapper(*args):
        print(f"Calling {func.__name__}")
        return func(*args)
    return wrapper`,
    exercises: `Write a custom context manager using the '@contextmanager' decorator.
Implement a Generator to process a dataset too large for memory.
Create a class hierarchy for a payment system using Abstract Base Classes.`
  },

  // --- JAVA ---
  {
    topic_id: 413, // Java Foundations
    explanation: `• JVM Architecture: JRE, JDK, and Bytecode execution
• Strong Typing: Primitives vs Wrapper classes
• Memory Management: Stack vs Heap allocation
• Static vs Instance: Variables and Methods
• Command Line: Compiling and running complex Java projects`,
    examples: `// Static vs Instance
public class Dev {
    static String role = "Software Engineer";
    String name;
}`,
    exercises: `Explain the difference between '==' and '.equals()' with code examples.
Create a project with multiple packages and compile via terminal.
Demonstrate primitive overflow and how to prevent it with BigInteger.`
  },
  {
    topic_id: 414, // Core Java Implementation
    explanation: `• OOP Core: Encapsulation, Polymorphism, and Method Overloading
• Collections Framework: List, Map, and Set implementations
• Exception Handling: Checked vs Unchecked and custom exceptions
• Interfaces vs Abstract Classes: When to use which pattern
• Streams API: Declarative data processing`,
    examples: `// Streams
List<String> result = list.stream()
    .filter(s -> s.length() > 5)
    .collect(Collectors.toList());`,
    exercises: `Implement a Custom Exception and handle it using try-with-resources.
Sort a List of custom objects using 'Comparator' and 'Comparable'.
Filter a Map of users by their activity status using Java Streams.`
  },
  {
    topic_id: 415, // Advanced Java Architecture
    explanation: `• Multithreading: Sync blocks, Locks, and ExecutorService
• Design Patterns: Singleton, Factory, and Observer implementations
• Spring Boot Core: Dependency Injection and Beans
• JDBC & Hibernate: ORM patterns and database connectivity
• JVM Tuning: GC algorithms and heap dump analysis`,
    examples: `// Threading
ExecutorService executor = Executors.newFixedThreadPool(10);
executor.submit(() -> System.out.println("Async Process"));`,
    exercises: `Implement a Thread-Safe Singleton using the 'volatile' keyword.
Design a REST API controller using Spring Boot annotations.
Write a native SQL query using JDBC and map results to POJOs.`
  },

  // --- JAVASCRIPT ---
  {
    topic_id: 416, // JavaScript Foundations
    explanation: `• Execution Context & Call Stack
• Scope: Global, Function, and Block (let vs var)
• Hoisting: Understanding declaration movement
• Primitive vs Reference Types
• Strict Mode: Writing safer ES6+ code`,
    examples: `// Closure
function outer() {
    let count = 0;
    return () => count++;
}`,
    exercises: `Demonstrate hoisting by calling a function before its declaration.
Explain why 'typeof null' is 'object' and how to check for actual null.
Implement a counter using closures to maintain private state.`
  },
  {
    topic_id: 417, // Core JavaScript (ES6+)
    explanation: `• Asynchronous JS: Callbacks, Promises, and Async/Await
• DOM Manipulation: Efficient query selectors and Event Delegation
• Arrow Functions: 'this' binding and syntax
• Modules: Export/Import patterns
• Fetch API: REST integration and Error boundaries`,
    examples: `// Async/Await
async function getData() {
    const res = await fetch(url);
    return res.json();
}`,
    exercises: `Fetch a list of users and render them as a card grid in the DOM.
Implement a debounced search function to limit API calls.
Merge two objects using the Spread operator and handle deep clones.`
  },
  {
    topic_id: 418, // Advanced JS Architecture
    explanation: `• Prototype Inheritance: Constructor functions and 'class' syntax
• Performance: Web Workers and Event Loop optimization
• Module Bundling: Webpack and Vite concepts
• State Management: Redux patterns and Context API
• Security: XSS prevention and JWT handling`,
    examples: `// Class
class User extends Entity {
    constructor(name) {
        super();
        this.name = name;
    }
}`,
    exercises: `Create a custom Pub/Sub event bus for component communication.
Implement a generic 'memoize' function to cache expensive calculations.
Secure a form against basic XSS by sanitizing user input.`
  },

  // --- MACHINE LEARNING ---
  {
    topic_id: 419, // ML Foundations
    explanation: `• Mathematics: Linear Algebra and Calculus basics for ML
• Data Preprocessing: Scaling, Normalization, and Missing values
• Linear Regression: Ordinary Least Squares (OLS)
• Performance Metrics: MSE, R2, and MAE
• Scikit-Learn: Pipelines and basic model training`,
    examples: `// Scaling
from sklearn.preprocessing import StandardScaler
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)`,
    exercises: `Normalize a synthetic dataset and plot the distribution change.
Implement Simple Linear Regression using only NumPy.
Identify and drop columns with more than 50% missing data in Pandas.`
  },
  {
    topic_id: 420, // Core ML Algorithms
    explanation: `• Classification: Logistic Regression, SVM, and KNN
• Tree-based Models: Decision Trees and Random Forests
• Validation: Cross-validation and Bias-Variance tradeoff
• Regularization: Lasso (L1) and Ridge (L2)
• Feature Engineering: Interaction terms and PCA`,
    examples: `// Random Forest
from sklearn.ensemble import RandomForestClassifier
model = RandomForestClassifier(n_estimators=100)`,
    exercises: `Calculate Confusion Matrix and F1-Score for a binary classifier.
Tuning a SVM model using 'GridSearchCV'.
Visualize the decision boundary of a KNN classifier with 2 features.`
  },
  {
    topic_id: 421, // Advanced ML Mastery
    explanation: `• Deep Learning: Neural Networks and Backpropagation
• Natural Language Processing: Tokenization, Word2Vec, and Transformers
• Model Deployment: Docker and Flask API for ML models
• Advanced Optimization: Gradient Descent variants (Adam, SGD)
• Ethics in AI: Fairness monitoring and Bias detection`,
    examples: `// Neural Net (Hypothetical)
model.add(Dense(64, activation='relu'))
model.add(Dense(1, activation='sigmoid'))`,
    exercises: `Implement a simple Neural Network layer from scratch (NumPy).
Clean and tokenize a text corpus for sentiment analysis.
Pack a trained Scikit-learn model into a Docker container.`
  },

  // --- SQL ---
  {
    topic_id: 422, // SQL Foundations
    explanation: `• Relational Theory: Tables, Rows, and Columns
• Primary Keys & Foreign Keys: Maintaining Data Integrity
• CRUD Operations: SELECT, INSERT, UPDATE, DELETE
• Filtering: WHERE, LIKE, IN, and BETWEEN clauses
• Sorting: ORDER BY and LIMIT patterns`,
    examples: `// Select
SELECT name, email 
FROM users 
WHERE role = 'admin' 
ORDER BY created_at DESC;`,
    exercises: `Retrieve all orders placed in the last 30 days.
Update all products in the 'Electronics' category with a 10% discount.
Create a table for 'Books' with proper primary and foreign keys.`
  },
  {
    topic_id: 423, // Advanced SQL Queries
    explanation: `• Joins: INNER, LEFT, RIGHT, and FULL implementations
• Aggregations: GROUP BY, HAVING, and Aggregate functions
• Subqueries: Correlated vs Non-correlated patterns
• Views & CTEs: Writing readable complex queries
• Transactions: ACID properties and Commit/Rollback`,
    examples: `// Join with CTE
WITH RecentSales AS (
  SELECT * FROM sales WHERE year = 2023
)
SELECT u.name, rs.total 
FROM users u JOIN RecentSales rs ON u.id = rs.user_id;`,
    exercises: `Find the total revenue per category for products with price > $100.
Identify users who have never placed an order using a LEFT JOIN.
Write a correlated subquery to find employees earning above department average.`
  },
  {
    topic_id: 424, // SQL Mastery & Architecture
    explanation: `• Optimization: Indexing (B-Tree, Hash) and Query Plans
• Normalization: 1NF, 2NF, and 3NF design patterns
• Stored Procedures & Triggers: Automating DB logic
• Security: SQL Injection prevention and Role-based access (RBAC)
• Scaling: Replication, Sharding, and Partitioning concepts`,
    examples: `// Indexing
CREATE INDEX idx_user_email ON users(email);`,
    exercises: `Analyze a slow query using EXPLAIN and optimize it with an index.
Refactor a flat table into 3rd Normal Form (3NF).
Write a database trigger to log all deletions from the 'inventory' table.`
  }
];

async function seedContent() {
  console.log('--- Starting Professional Content Seeding ---');
  try {
    // Clear old content for these specialized IDs
    const targetIds = professionalContent.map(c => c.topic_id);
    await query('DELETE FROM content WHERE topic_id = ANY($1)', [targetIds]);
    console.log('Cleared old content for target topics.');

    for (const item of professionalContent) {
      // Explanation
      await query(
        'INSERT INTO content (topic_id, material_type, content) VALUES ($1, $2, $3)',
        [item.topic_id, 'explanation', item.explanation]
      );
      // Examples
      await query(
        'INSERT INTO content (topic_id, material_type, content) VALUES ($1, $2, $3)',
        [item.topic_id, 'examples', item.examples]
      );
      // Exercises
      await query(
        'INSERT INTO content (topic_id, material_type, content) VALUES ($1, $2, $3)',
        [item.topic_id, 'exercises', item.exercises]
      );
    }

    console.log('✅ Successfully seeded professional content for 15 core topics!');
  } catch (err) {
    console.error('Error seeding content:', err);
  } finally {
    await pool.end();
  }
}

seedContent();
