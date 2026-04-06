import { query } from './config/db.js';
import pool from './config/db.js';

const welcomeUpdates = [
  {
    topic_id: 413,
    content: `Welcome to Java Foundations!
In this module, we cover the building blocks essential for every developer. Understanding these primitive concepts is critical for building scalable applications.

• JVM Architecture: JRE, JDK, and Bytecode execution
• Strong Typing: Primitives vs Wrapper classes
• Memory Management: Stack vs Heap allocation
• Static vs Instance: Variables and Methods
• Command Line: Compiling and running complex Java projects`
  },
  {
    topic_id: 414,
    content: `Welcome to Core Java Implementation!
Master the OOP patterns and Java APIs used in professional enterprise software.

• OOP Core: Encapsulation, Polymorphism, and Method Overloading
• Collections Framework: List, Map, and Set implementations
• Exception Handling: Checked vs Unchecked and custom exceptions
• Interfaces vs Abstract Classes: When to use which pattern
• Streams API: Declarative data processing`
  },
  {
    topic_id: 415,
    content: `Welcome to Advanced Java Architecture!
Enterprise-grade Java for high-performance, distributed, and resilient applications.

• Multithreading: Sync blocks, Locks, and ExecutorService
• Design Patterns: Singleton, Factory, and Observer implementations
• Spring Boot Core: Dependency Injection and Beans
• JDBC and Hibernate: ORM patterns and database connectivity
• JVM Tuning: GC algorithms and heap dump analysis`
  },
  {
    topic_id: 410,
    content: `Welcome to Python Foundations!
In this module, we cover the foundational building blocks every Python developer must master.

• Introduction to Python Architecture
• Variables: Dynamic Typing and Memory Allocation
• Primitive Data Types: Strings, Integers, Floats, Booleans
• Control Flow: Advanced conditional logic and Loop optimization
• Basic I/O: Handling user input and formatted strings`
  },
  {
    topic_id: 411,
    content: `Welcome to Core Python Development!
Dive into the core tools and data structures that power real-world Python applications.

• Data Structures: Lists, Tuples, Sets, and Dictionaries
• Functional Programming: Map, Filter, Reduce and Lambda expressions
• List Comprehensions: Semantic and performance benefits
• Module Management: virtualenv, pip, and requirements.txt
• File I/O: Context managers and large file processing`
  },
  {
    topic_id: 412,
    content: `Welcome to Advanced Python Mastery!
Elite-level concepts for engineers building enterprise-grade Python systems.

• Object-Oriented Design: Inheritance, Mixins, and Abstract Base Classes
• Metaprogramming: Decorators, Context Managers, and Generators
• Concurrency: Threading vs multiprocessing vs asyncio
• Testing: Unit tests and Mocking with pytest
• Performance: Profile analysis and C-extensions`
  },
  {
    topic_id: 416,
    content: `Welcome to JavaScript Foundations!
Core concepts that every modern JS developer needs to deeply understand.

• Execution Context and Call Stack
• Scope: Global, Function, and Block (let vs var)
• Hoisting: Understanding declaration movement
• Primitive vs Reference Types
• Strict Mode: Writing safer ES6+ code`
  },
  {
    topic_id: 417,
    content: `Welcome to Core JavaScript (ES6+)!
Modern asynchronous and declarative programming for real-world applications.

• Asynchronous JS: Callbacks, Promises, and Async/Await
• DOM Manipulation: Efficient query selectors and Event Delegation
• Arrow Functions: 'this' binding and syntax
• Modules: Export/Import patterns
• Fetch API: REST integration and Error boundaries`
  },
  {
    topic_id: 418,
    content: `Welcome to Advanced JavaScript Architecture!
Advanced patterns used by senior engineers at product companies.

• Prototype Inheritance: Constructor functions and class syntax
• Performance: Web Workers and Event Loop optimization
• Module Bundling: Webpack and Vite concepts
• State Management: Redux patterns and Context API
• Security: XSS prevention and JWT handling`
  },
  {
    topic_id: 419,
    content: `Welcome to Machine Learning Foundations!
Start your journey into AI with the mathematics and tools that power ML.

• Mathematics: Linear Algebra and Calculus basics for ML
• Data Preprocessing: Scaling, Normalization, and Missing values
• Linear Regression: Ordinary Least Squares (OLS)
• Performance Metrics: MSE, R2, and MAE
• Scikit-Learn: Pipelines and basic model training`
  },
  {
    topic_id: 420,
    content: `Welcome to Core ML Algorithms!
The essential supervised and unsupervised algorithms used in production.

• Classification: Logistic Regression, SVM, and KNN
• Tree-based Models: Decision Trees and Random Forests
• Validation: Cross-validation and Bias-Variance tradeoff
• Regularization: Lasso (L1) and Ridge (L2)
• Feature Engineering: Interaction terms and PCA`
  },
  {
    topic_id: 421,
    content: `Welcome to Advanced ML Mastery!
Deep learning, NLP, and deployment — the frontier of modern AI.

• Deep Learning: Neural Networks and Backpropagation
• Natural Language Processing: Tokenization and Transformers
• Model Deployment: Docker and Flask API for ML models
• Advanced Optimization: Gradient Descent variants (Adam, SGD)
• Ethics in AI: Fairness monitoring and Bias detection`
  },
  {
    topic_id: 422,
    content: `Welcome to SQL Foundations!
The relational model and CRUD operations — the bedrock of every data-driven product.

• Relational Theory: Tables, Rows, and Columns
• Primary Keys and Foreign Keys: Maintaining Data Integrity
• CRUD Operations: SELECT, INSERT, UPDATE, DELETE
• Filtering: WHERE, LIKE, IN, and BETWEEN clauses
• Sorting: ORDER BY and LIMIT patterns`
  },
  {
    topic_id: 423,
    content: `Welcome to Advanced SQL Queries!
Write complex, optimized queries that power real-world analytics dashboards.

• Joins: INNER, LEFT, RIGHT, and FULL implementations
• Aggregations: GROUP BY, HAVING, and Aggregate functions
• Subqueries: Correlated vs Non-correlated patterns
• Views and CTEs: Writing readable complex queries
• Transactions: ACID properties and Commit/Rollback`
  },
  {
    topic_id: 424,
    content: `Welcome to SQL Mastery and Architecture!
Database performance, security, and large-scale architecture for senior engineers.

• Optimization: Indexing (B-Tree, Hash) and Query Plans
• Normalization: 1NF, 2NF, and 3NF design patterns
• Stored Procedures and Triggers: Automating DB logic
• Security: SQL Injection prevention and Role-based access
• Scaling: Replication, Sharding, and Partitioning concepts`
  }
];

async function updateWelcome() {
  console.log('--- Updating welcome messages for all topics ---');
  let count = 0;
  for (const item of welcomeUpdates) {
    await query(
      `UPDATE content SET content = $1 WHERE topic_id = $2 AND material_type = 'explanation'`,
      [item.content, item.topic_id]
    );
    count++;
  }
  console.log(`✅ Updated ${count} topics with welcome messages!`);
  await pool.end();
}

updateWelcome().catch(console.error);
