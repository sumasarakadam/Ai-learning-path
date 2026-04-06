/**
 * Seed script: Core Java Implementation Phase (Medium)
 * Topic ID: 414 — "Core Java Implementation"
 * Domain:   2  — Java
 *
 * Run: node seed_java_medium_phase.js
 */

import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;

const pool = new Pool({
  user:     process.env.DB_USER,
  host:     process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port:     process.env.DB_PORT,
});

// ══════════════════════════════════════════════════════════════
// CORE JAVA MEDIUM PHASE — 10 Topics
// ══════════════════════════════════════════════════════════════
const javaMediumContent = {
  sections: [

    // ─── 1. Advanced OOP ────────────────────────────────────────
    {
      title: "Advanced OOP Concepts",
      icon: "🏗️",
      concepts: [
        {
          name: "Constructor Types (Default & Parameterized)",
          explanation: "A constructor is a special method that runs when an object is created. It has the same name as the class and no return type.\n\nDefault Constructor (no parameters):\npublic class Student {\n    String name;\n    int age;\n\n    // Default constructor\n    public Student() {\n        this.name = \"Unknown\";\n        this.age = 0;\n    }\n}\n// Usage:\nStudent s = new Student(); // calls default constructor\n\nParameterized Constructor (with parameters):\npublic class Student {\n    String name;\n    int age;\n\n    // Parameterized constructor\n    public Student(String name, int age) {\n        this.name = name;\n        this.age = age;\n    }\n}\n// Usage:\nStudent s = new Student(\"Ravi\", 20);\n\nIf you define any constructor, Java does NOT auto-create the default one."
        },
        {
          name: "Constructor Overloading",
          explanation: "Constructor overloading means having multiple constructors with different parameter lists. Java chooses which to call based on arguments.\n\nExample:\npublic class Box {\n    double length, width, height;\n\n    // No argument\n    public Box() {\n        length = width = height = 1.0;\n    }\n\n    // One argument (cube)\n    public Box(double side) {\n        length = width = height = side;\n    }\n\n    // Three arguments\n    public Box(double l, double w, double h) {\n        length = l; width = w; height = h;\n    }\n\n    double volume() { return length * width * height; }\n}\n\n// Usage:\nBox b1 = new Box();          // 1x1x1 = 1.0\nBox b2 = new Box(4.0);       // 4x4x4 = 64.0\nBox b3 = new Box(2, 3, 5);   // 2x3x5 = 30.0"
        },
        {
          name: "this keyword",
          explanation: "this refers to the current object instance. Used to:\n1. Distinguish between instance variable and parameter with same name\n2. Call another constructor from the same class (constructor chaining)\n3. Pass current object as argument\n\nExample 1 — Resolve naming conflict:\npublic class Person {\n    String name;\n    int age;\n\n    public Person(String name, int age) {\n        this.name = name;  // this.name = field, name = parameter\n        this.age  = age;\n    }\n}\n\nExample 2 — Constructor chaining:\npublic class Person {\n    String name;\n    int age;\n    String city;\n\n    public Person(String name) {\n        this(name, 0, \"Unknown\"); // calls 3-param constructor\n    }\n\n    public Person(String name, int age, String city) {\n        this.name = name;\n        this.age  = age;\n        this.city = city;\n    }\n}\n// this() call must be FIRST statement in the constructor."
        },
        {
          name: "super keyword",
          explanation: "super refers to the parent (superclass) object. Used to:\n1. Access parent class fields or methods\n2. Call parent constructor\n\nExample — Calling parent constructor:\nclass Animal {\n    String name;\n    public Animal(String name) {\n        this.name = name;\n        System.out.println(\"Animal created: \" + name);\n    }\n    public void makeSound() {\n        System.out.println(name + \" makes a sound\");\n    }\n}\n\nclass Dog extends Animal {\n    String breed;\n\n    public Dog(String name, String breed) {\n        super(name);      // calls Animal(String name)\n        this.breed = breed;\n    }\n\n    public void makeSound() {\n        super.makeSound();        // call parent method\n        System.out.println(name + \" barks: Woof!\");\n    }\n}\n\nDog d = new Dog(\"Buddy\", \"Labrador\");\nd.makeSound();\n// Output: Animal created: Buddy\n//         Buddy makes a sound\n//         Buddy barks: Woof!\n\nsuper() must be the FIRST statement in a subclass constructor."
        },
        {
          name: "Method Overriding & Runtime Polymorphism",
          explanation: "Method Overriding: A subclass provides its own implementation of a method defined in the parent class.\n\nRules:\n• Same method name, same parameters, same return type\n• Use @Override annotation (optional but recommended)\n• Access modifier cannot be more restrictive than parent\n\nExample:\nclass Shape {\n    public double area() {\n        return 0;\n    }\n    public void display() {\n        System.out.println(\"Area = \" + area());\n    }\n}\n\nclass Circle extends Shape {\n    double radius;\n    public Circle(double r) { radius = r; }\n\n    @Override\n    public double area() {\n        return Math.PI * radius * radius; // override parent\n    }\n}\n\nclass Rectangle extends Shape {\n    double w, h;\n    public Rectangle(double w, double h) { this.w=w; this.h=h; }\n\n    @Override\n    public double area() { return w * h; }\n}\n\n// Runtime Polymorphism — Dynamic Method Dispatch:\nShape s1 = new Circle(5);      // parent ref, child object\nShape s2 = new Rectangle(4,6);\n\ns1.display(); // calls Circle.area()    → 78.54\ns2.display(); // calls Rectangle.area() → 24.0\n// Java decides which area() to call at RUNTIME based on actual object type."
        },
        {
          name: "Abstract Classes",
          explanation: "An abstract class cannot be instantiated directly. It can have both abstract methods (no body) and concrete methods (with body). Used as a common base template.\n\nSyntax:\nabstract class Vehicle {\n    String brand;        // regular field\n\n    public Vehicle(String brand) {\n        this.brand = brand;\n    }\n\n    // Abstract method — subclass MUST implement this\n    public abstract double fuelEfficiency();\n\n    // Concrete method — inherited as is\n    public void displayInfo() {\n        System.out.println(brand + \" efficiency: \" + fuelEfficiency() + \" km/L\");\n    }\n}\n\nclass Car extends Vehicle {\n    double kmPerLitre;\n    public Car(String brand, double kpl) {\n        super(brand); this.kmPerLitre = kpl;\n    }\n\n    @Override\n    public double fuelEfficiency() { return kmPerLitre; }\n}\n\nVehicle v = new Car(\"Toyota\", 18.5);\nv.displayInfo(); // Toyota efficiency: 18.5 km/L\n\nKey points:\n• abstract class can have constructor (called via super())\n• Can have both abstract and non-abstract methods\n• Subclass MUST implement all abstract methods (or be abstract itself)\n• Cannot instantiate: new Vehicle() → compile error"
        },
        {
          name: "Interfaces & Multiple Inheritance",
          explanation: "An interface is a 100% abstract contract — it defines what a class must do, not how.\n\nSyntax:\ninterface Flyable {\n    void fly();    // implicitly public abstract\n    default void land() {\n        System.out.println(\"Landing...\"); // default method (Java 8+)\n    }\n}\n\ninterface Swimmable {\n    void swim();\n}\n\n// Implement multiple interfaces — Multiple Inheritance of type:\nclass Duck implements Flyable, Swimmable {\n    @Override\n    public void fly()  { System.out.println(\"Duck is flying\"); }\n    @Override\n    public void swim() { System.out.println(\"Duck is swimming\"); }\n}\n\nDuck d = new Duck();\nd.fly();   // Duck is flying\nd.swim();  // Duck is swimming\nd.land();  // Landing...\n\n// Interface as type:\nFlyable f = new Duck();  // reference to interface\nf.fly();\n\nAbstract Class vs Interface:\n• Abstract class: partial implementation, 'is-a' relationship\n• Interface: pure contract, 'can-do' relationship\n• A class can extend only 1 class but implement MANY interfaces"
        }
      ]
    },

    // ─── 2. Access Modifiers & Encapsulation ────────────────────
    {
      title: "Access Modifiers & Encapsulation",
      icon: "🔒",
      concepts: [
        {
          name: "Access Modifiers (public, private, protected, default)",
          explanation: "Access modifiers control the visibility of classes, variables, and methods.\n\nModifier    | Same Class | Same Package | Subclass | Other Package\npublic      |    YES     |     YES      |   YES    |     YES\nprotected   |    YES     |     YES      |   YES    |      NO\ndefault     |    YES     |     YES      |    NO    |      NO\nprivate     |    YES     |      NO      |    NO    |      NO\n\nExamples:\npublic class Bank {            // accessible everywhere\n    public String name;        // anyone can read/write\n    protected double reserve;  // subclasses + same package\n    String code;               // default — same package only\n    private String secretKey;  // this class only\n\n    public String getKey() { return secretKey; }  // controlled access\n}\n\nBest practices:\n• Fields → always private (encapsulation)\n• Methods → public if part of API, private if internal helper\n• Keep least visibility needed: private > default > protected > public"
        },
        {
          name: "Getter and Setter Methods",
          explanation: "Since fields should be private, getters and setters provide controlled read/write access.\n\nGetter — read the value:\npublic String getName() { return name; }\n\nSetter — write with validation:\npublic void setAge(int age) {\n    if (age >= 0 && age <= 120) {\n        this.age = age;\n    } else {\n        System.out.println(\"Invalid age: \" + age);\n    }\n}\n\nFull Example:\npublic class Student {\n    private String name;\n    private double gpa;\n\n    // Getter\n    public String getName() { return name; }\n    public double getGpa()  { return gpa; }\n\n    // Setter with validation\n    public void setName(String name) {\n        if (name != null && !name.isBlank()) this.name = name;\n    }\n    public void setGpa(double gpa) {\n        if (gpa >= 0.0 && gpa <= 10.0) this.gpa = gpa;\n    }\n}\n\nStudent s = new Student();\ns.setName(\"Priya\");\ns.setGpa(9.1);\nSystem.out.println(s.getName() + \" GPA: \" + s.getGpa());\n// Priya GPA: 9.1"
        },
        {
          name: "Encapsulation & Data Hiding",
          explanation: "Encapsulation = binding data (fields) and methods that operate on the data into a single unit (class), and restricting external access to internal details.\n\nFormula: Encapsulation = Data + Methods + Access Control\n\nBenefits:\n1. Data integrity — validate before setting\n2. Security — hide sensitive internal state\n3. Flexibility — change internals without breaking users\n4. Maintainability — changes isolated to one class\n\nFull Example:\npublic class BankAccount {\n    private double balance;       // hidden\n    private String accountId;    // hidden\n\n    public BankAccount(String id, double initial) {\n        this.accountId = id;\n        this.balance   = (initial >= 0) ? initial : 0;\n    }\n\n    // Read-only access to balance\n    public double getBalance() { return balance; }\n\n    // Controlled operations\n    public void deposit(double amount) {\n        if (amount > 0) balance += amount;\n    }\n\n    public boolean withdraw(double amount) {\n        if (amount > 0 && amount <= balance) {\n            balance -= amount;\n            return true;  // success\n        }\n        return false;  // insufficient funds\n    }\n}\n\nBankAccount acc = new BankAccount(\"12345\", 10000);\nacc.deposit(5000);\nacc.withdraw(2000);\nSystem.out.println(acc.getBalance()); // 13000.0\n// Direct balance access not possible: acc.balance → compile error"
        }
      ]
    },

    // ─── 3. Static & Final ───────────────────────────────────────
    {
      title: "Static & Final Keywords",
      icon: "🔧",
      concepts: [
        {
          name: "static Variable & static Method",
          explanation: "static members belong to the CLASS, not to any individual object. All instances share one copy of static variables.\n\nStatic Variable — shared counter:\nclass Student {\n    String name;\n    static int totalStudents = 0;  // shared among ALL Students\n\n    public Student(String name) {\n        this.name = name;\n        totalStudents++;  // increments ONE shared variable\n    }\n\n    public static int getTotal() { return totalStudents; }\n}\n\nStudent s1 = new Student(\"Ravi\");\nStudent s2 = new Student(\"Priya\");\nStudent s3 = new Student(\"Kiran\");\nSystem.out.println(Student.getTotal()); // 3\n\nStatic Method — call without object:\nclass MathUtils {\n    public static int square(int n) { return n * n; }\n    public static double circleArea(double r) {\n        return Math.PI * r * r;\n    }\n}\nSystem.out.println(MathUtils.square(7));        // 49\nSystem.out.println(MathUtils.circleArea(5.0));  // 78.54\n\nRules for static methods:\n• Can access only static members (not instance fields)\n• Cannot use 'this' or 'super'\n• Called via ClassName.method() (no object needed)"
        },
        {
          name: "static Block",
          explanation: "A static block runs ONCE when the class is first loaded into memory, before any object is created or any static method is called. Used for one-time class initialization.\n\nSyntax:\nstatic {\n    // initialization code\n}\n\nExample:\nclass DatabaseConfig {\n    static String url;\n    static int port;\n    static boolean initialized;\n\n    // Static block — runs ONCE when class loads\n    static {\n        System.out.println(\"Loading DB configuration...\");\n        url = \"jdbc:postgresql://localhost\";\n        port = 5432;\n        initialized = true;\n        System.out.println(\"DB config loaded.\");\n    }\n\n    public static void connect() {\n        if (initialized) {\n            System.out.println(\"Connecting to \" + url + \":\" + port);\n        }\n    }\n}\n\n// Output when first class usage:\n// Loading DB configuration...\n// DB config loaded.\nDatabaseConfig.connect(); // Connecting to jdbc:postgresql://localhost:5432\n\nExecution order: static block → static methods → constructors"
        },
        {
          name: "final Variables, Methods & Classes",
          explanation: "final prevents change — applied to variables, methods, or classes.\n\n1. FINAL VARIABLE — value cannot change (constant):\npublic static final double PI    = 3.14159;\npublic static final int MAX_SIZE = 100;\npublic static final String APP   = \"JavaApp\";\n// PI = 4.0; → compile error!\n\nConvention: UPPER_SNAKE_CASE for constants.\n\n2. FINAL METHOD — cannot be overridden by subclass:\nclass BankAccount {\n    // Algorithm must not be changed by subclasses\n    public final void processTransaction(double amount) {\n        validate(amount);\n        execute(amount);\n        logTransaction(amount);\n    }\n    protected void validate(double amount) { ... }\n    protected void execute(double amount)  { ... }\n    protected void logTransaction(double amount) { ... }\n}\n// Subclass CANNOT override processTransaction()\n\n3. FINAL CLASS — cannot be extended (subclassed):\nfinal class ImmutablePoint {\n    private final int x, y;\n    public ImmutablePoint(int x, int y) { this.x=x; this.y=y; }\n    public int getX() { return x; }\n    public int getY() { return y; }\n}\n// class Point3D extends ImmutablePoint { } → compile error!\n\nJava's String, Integer, and all wrapper classes are final classes."
        }
      ]
    },

    // ─── 4. Exception Handling ──────────────────────────────────
    {
      title: "Exception Handling (Advanced)",
      icon: "⚠️",
      concepts: [
        {
          name: "Checked vs Unchecked Exceptions",
          explanation: "Exception Hierarchy:\nThrowable\n├── Error              (JVM-level: OutOfMemoryError — don't catch)\n└── Exception\n    ├── Checked         (must handle at compile time)\n    └── RuntimeException (Unchecked — detected at runtime)\n\nCHECKED Exceptions — compiler forces you to handle them:\n• IOException, SQLException, FileNotFoundException\n• Must use try-catch OR throws declaration\n\nExample (Checked):\npublic void readFile(String path) throws IOException {\n    BufferedReader reader = new BufferedReader(new FileReader(path));\n    String line;\n    while ((line = reader.readLine()) != null) {\n        System.out.println(line);\n    }\n    reader.close();\n}\n\nUNCHECKED (RuntimeException) — optional to handle:\n• NullPointerException — calling method on null object\n• ArrayIndexOutOfBoundsException — invalid array index\n• NumberFormatException — invalid string to number conversion\n• ArithmeticException — divide by zero\n• ClassCastException — invalid type cast\n\nExample (Unchecked):\nString s = null;\ns.length(); // NullPointerException at runtime\n\nint[] arr = {1, 2, 3};\narr[10]; // ArrayIndexOutOfBoundsException"
        },
        {
          name: "try-catch-finally & Multiple Catch Blocks",
          explanation: "try — wraps code that might throw exception\ncatch — handles a specific exception type\nfinally — ALWAYS executes (cleanup)\n\nMultiple Catch Blocks:\ntry {\n    String[] data = {\"10\", \"abc\", \"0\"};\n    int index = 5;                           // might throw ArrayIndexOutOfBoundsException\n    String raw  = data[index];\n    int value   = Integer.parseInt(raw);     // might throw NumberFormatException\n    int result  = 100 / value;               // might throw ArithmeticException\n    System.out.println(\"Result: \" + result);\n\n} catch (ArrayIndexOutOfBoundsException e) {\n    System.out.println(\"Index error: \" + e.getMessage());\n} catch (NumberFormatException e) {\n    System.out.println(\"Parse error: \" + e.getMessage());\n} catch (ArithmeticException e) {\n    System.out.println(\"Math error: \" + e.getMessage());\n} catch (Exception e) {\n    System.out.println(\"Unknown error: \" + e.getMessage());\n} finally {\n    System.out.println(\"Cleanup: always runs\");\n}\n\nRules:\n• Catch most specific exception FIRST, general last\n• finally always runs — even if exception occurs or return happens\n• Multi-catch (Java 7+): catch (IOException | SQLException e)"
        },
        {
          name: "Nested Try-Catch",
          explanation: "Try-catch blocks can be nested — inner handles specific cases, outer catches anything the inner misses.\n\nReal-world Example — Database + File:\npublic void saveDataToFile(String dbQuery, String filePath) {\n    try {\n        // Outer try: database operation\n        System.out.println(\"Connecting to database...\");\n        if (dbQuery == null) throw new IllegalArgumentException(\"Query is null\");\n\n        String data = executeQuery(dbQuery);\n\n        try {\n            // Inner try: file operation\n            FileWriter writer = new FileWriter(filePath);\n            writer.write(data);\n            writer.close();\n            System.out.println(\"Data saved successfully!\");\n        } catch (IOException e) {\n            System.out.println(\"File error: \" + e.getMessage());\n            // Don't rethrow — we still want outer to complete\n        }\n\n    } catch (IllegalArgumentException e) {\n        System.out.println(\"Invalid query: \" + e.getMessage());\n    } catch (Exception e) {\n        System.out.println(\"Database error: \" + e.getMessage());\n    } finally {\n        System.out.println(\"Connection closed\"); // always runs\n    }\n}"
        },
        {
          name: "throw, throws & Custom Exceptions",
          explanation: "throw — manually throw an exception:\nthrow new IllegalArgumentException(\"Age cannot be negative\");\nthrow new NullPointerException(\"Object is null\");\n\nthrows — declare that a method may throw checked exception:\npublic void connect(String url) throws IOException, SQLException {\n    // caller MUST handle these exceptions\n}\n\nCustom Exception:\n// Checked custom exception\nclass InsufficientFundsException extends Exception {\n    private double amount;\n    public InsufficientFundsException(double amount) {\n        super(\"Insufficient funds! Need: ₹\" + amount);\n        this.amount = amount;\n    }\n    public double getAmount() { return amount; }\n}\n\n// Unchecked custom exception\nclass InvalidAgeException extends RuntimeException {\n    public InvalidAgeException(int age) {\n        super(\"Age \" + age + \" is invalid. Must be 0-120.\");\n    }\n}\n\n// Usage:\npublic void setAge(int age) {\n    if (age < 0 || age > 120) {\n        throw new InvalidAgeException(age); // always throw, never return\n    }\n    this.age = age;\n}\n\npublic void withdraw(double amount) throws InsufficientFundsException {\n    if (amount > balance) throw new InsufficientFundsException(amount - balance);\n    balance -= amount;\n}"
        }
      ]
    },

    // ─── 5. Collections Framework ───────────────────────────────
    {
      title: "Java Collections Framework",
      icon: "📦",
      concepts: [
        {
          name: "List Interface – ArrayList & LinkedList",
          explanation: "List: ordered collection, allows duplicates, index-based access.\n\nArrayList — backed by dynamic array (fast read O(1), slow insert/delete in middle):\nimport java.util.*;\nList<String> list = new ArrayList<>();\nlist.add(\"Java\");            // append end\nlist.add(0, \"Python\");       // insert at index 0\nlist.get(1);                  // \"Java\" — O(1) access\nlist.remove(\"Python\");        // remove by value\nlist.size();                  // size\nlist.contains(\"Java\");        // true\nCollections.sort(list);       // sort alphabetically\n\nLinkedList — backed by doubly-linked list (fast insert/delete O(1), slow random access O(n)):\nLinkedList<Integer> ll = new LinkedList<>();\nll.add(10);\nll.addFirst(5);     // add at front\nll.addLast(20);     // add at end\nll.removeFirst();   // remove front\nll.offer(30);       // enqueue (for Queue usage)\nll.poll();          // dequeue (removes head)\nll.peek();          // look at head without removing\n\nWhen to use:\n• ArrayList → read-heavy, random access, most common choice\n• LinkedList → frequent insert/delete at start/end, queue operations\n\nVector: Thread-safe ArrayList (used in legacy code)."
        },
        {
          name: "Set Interface – HashSet, LinkedHashSet, TreeSet",
          explanation: "Set: NO duplicates allowed. Adding a duplicate does nothing.\n\nHashSet — no ordering, O(1) add/remove/contains:\nSet<String> set = new HashSet<>();\nset.add(\"Java\"); set.add(\"Python\"); set.add(\"Java\"); // duplicate ignored\nSystem.out.println(set); // [Python, Java] — any order\nset.contains(\"Java\");  // true\nset.remove(\"Python\");\nset.size();            // 1\n\nLinkedHashSet — insertion order preserved:\nSet<String> linked = new LinkedHashSet<>();\nlinked.add(\"C\"); linked.add(\"Java\"); linked.add(\"Python\");\nSystem.out.println(linked); // [C, Java, Python] — insertion order\n\nTreeSet — sorted (natural order), O(log n):\nSet<Integer> tree = new TreeSet<>();\ntree.add(5); tree.add(1); tree.add(9); tree.add(3);\nSystem.out.println(tree); // [1, 3, 5, 9] — always sorted\n\nTreeSet ts = (TreeSet<Integer>) new TreeSet<>(Arrays.asList(1,3,5,7,9));\nts.first();          // 1\nts.last();           // 9\nts.headSet(5);       // [1, 3] — less than 5\nts.tailSet(5);       // [5, 7, 9] — >= 5"
        },
        {
          name: "Map Interface – HashMap, LinkedHashMap, TreeMap",
          explanation: "Map: key-value pairs. Keys are unique. Values can duplicate.\n\nHashMap — no order, O(1) get/put:\nMap<String, Integer> scores = new HashMap<>();\nscores.put(\"Ravi\", 85);\nscores.put(\"Priya\", 92);\nscores.put(\"Ravi\", 90);   // duplicate key → overwrites!\nscores.get(\"Ravi\");        // 90\nscores.containsKey(\"Priya\"); // true\nscores.getOrDefault(\"Kiran\", 0); // 0 — safe get\n\n// Iterate entries:\nfor (Map.Entry<String, Integer> e : scores.entrySet()) {\n    System.out.println(e.getKey() + \" → \" + e.getValue());\n}\n\n// Functional iterate (Java 8+):\nscores.forEach((name, score) -> System.out.println(name + \": \" + score));\n\nLinkedHashMap — preserves insertion order:\nMap<String, String> capitals = new LinkedHashMap<>();\ncapitals.put(\"India\", \"New Delhi\");\ncapitals.put(\"USA\", \"Washington D.C.\");\n// iterates in put order\n\nTreeMap — sorted by key, O(log n):\nMap<String, Integer> sorted = new TreeMap<>(scores);\n// Keys in alphabetical order"
        },
        {
          name: "Iterators & Sorting – Comparable vs Comparator",
          explanation: "Iterator — safe way to traverse and remove from a collection:\nList<String> list = new ArrayList<>(Arrays.asList(\"A\",\"B\",\"C\",\"D\"));\nIterator<String> it = list.iterator();\nwhile (it.hasNext()) {\n    String s = it.next();\n    if (s.equals(\"B\")) it.remove(); // safe removal during iteration\n}\nSystem.out.println(list); // [A, C, D]\n\nComparable — natural ordering (inside the class):\nclass Employee implements Comparable<Employee> {\n    String name; int salary;\n\n    @Override\n    public int compareTo(Employee other) {\n        return Integer.compare(this.salary, other.salary); // sort by salary\n    }\n}\nList<Employee> emps = ...;\nCollections.sort(emps); // uses compareTo()\n\nComparator — external/custom ordering:\n// By name:\nemps.sort(Comparator.comparing(e -> e.name));\n\n// By salary descending:\nemps.sort(Comparator.comparingInt((Employee e) -> e.salary).reversed());\n\n// Chain multiple sorts:\nemps.sort(Comparator.comparingInt((Employee e) -> e.salary)\n                    .thenComparing(e -> e.name));\n\nComparable = natural order (one way, inside class)\nComparator = custom order (flexible, external, multiple ways)"
        }
      ]
    },

    // ─── 6. Generics ─────────────────────────────────────────────
    {
      title: "Generics",
      icon: "🔬",
      concepts: [
        {
          name: "Why Generics? Type Safety",
          explanation: "Generics allow classes and methods to work with ANY type while providing compile-time type checking.\n\nWithout generics (old, unsafe way):\nList list = new ArrayList();      // raw type\nlist.add(\"Hello\");\nlist.add(100);                    // can mix types!\nString s = (String) list.get(1); // ClassCastException at runtime!\n\nWith generics (type-safe):\nList<String> list = new ArrayList<>(); // parameterized type\nlist.add(\"Hello\");\n// list.add(100); → compile ERROR — Java catches it early!\nString s = list.get(0);              // no casting needed!\n\nCommon generic types:\nList<String>         → list of strings\nList<Integer>        → list of integers\nMap<String, Integer> → string keys, integer values\nMap<Integer, List<String>> → maps to list of strings\n\nType Parameters (standard conventions):\nT — Type (general)\nE — Element (in collections)\nK, V — Key, Value (in Maps)\nN — Number\nR — Return type"
        },
        {
          name: "Generic Classes & Generic Methods",
          explanation: "Generic Class — works with any type:\npublic class Box<T> {\n    private T value;\n\n    public Box(T value) { this.value = value; }\n    public T getValue()  { return value; }\n    public void setValue(T val) { this.value = val; }\n\n    @Override\n    public String toString() {\n        return \"Box[\" + value + \" (\" + value.getClass().getSimpleName() + \")]\"; \n    }\n}\n\n// Usage:\nBox<String>  strBox = new Box<>(\"Hello\");\nBox<Integer> intBox = new Box<>(42);\nBox<Double>  dblBox = new Box<>(3.14);\nSystem.out.println(strBox); // Box[Hello (String)]\nSystem.out.println(intBox); // Box[42 (Integer)]\n\nGeneric Method — works with any type:\npublic static <T> void swap(T[] arr, int i, int j) {\n    T temp = arr[i];\n    arr[i] = arr[j];\n    arr[j] = temp;\n}\n\npublic static <T extends Comparable<T>> T findMax(List<T> list) {\n    T max = list.get(0);\n    for (T item : list) {\n        if (item.compareTo(max) > 0) max = item;\n    }\n    return max;\n}\n\n// Usage:\nInteger[] nums = {3, 1, 4, 1, 5};\nswap(nums, 0, 4);\nSystem.out.println(findMax(Arrays.asList(10, 3, 7, 15, 8))); // 15"
        },
        {
          name: "Bounded Types",
          explanation: "Bounded types restrict which types can be used as the type parameter.\n\nUpper Bound (<T extends Type>) — T must be Type or a subclass:\npublic class NumberBox<T extends Number> {\n    private T value;\n    public NumberBox(T value) { this.value = value; }\n\n    public double doubled() {\n        return value.doubleValue() * 2; // works because T extends Number\n    }\n}\n\nNumberBox<Integer> ib = new NumberBox<>(10);    // ✔\nNumberBox<Double>  db = new NumberBox<>(3.14);   // ✔\n// NumberBox<String>  sb = new NumberBox<>(\"hi\"); // ✗ compile error\n\nSystem.out.println(ib.doubled()); // 20.0\nSystem.out.println(db.doubled()); // 6.28\n\nBounded method — only numbers:\npublic static <T extends Number & Comparable<T>> T min(T a, T b) {\n    return a.compareTo(b) <= 0 ? a : b;\n}\nSystem.out.println(min(10, 7));       // 7\nSystem.out.println(min(3.14, 2.71));  // 2.71\n\nWildcards:\nList<?> any          → list of any type (read-only)\nList<? extends Number> → list of Number or subtype (read)\nList<? super Integer>  → list of Integer or supertype (write)"
        }
      ]
    },

    // ─── 7. File Handling ────────────────────────────────────────
    {
      title: "File Handling",
      icon: "📁",
      concepts: [
        {
          name: "File Class & File Operations",
          explanation: "The File class represents a file or directory path. It can check existence, create files, list directories.\n\nimport java.io.*;\n\nFile file = new File(\"data/students.txt\");\n\n// Check properties:\nfile.exists();       // true/false\nfile.isFile();       // true if it's a file\nfile.isDirectory();  // true if it's a directory\nfile.length();       // file size in bytes\nfile.getName();      // \"students.txt\"\nfile.getParent();    // \"data\"\nfile.getAbsolutePath();\n\n// Create:\nfile.createNewFile();  // throws IOException\nnew File(\"data\").mkdirs(); // create directory (and parents)\n\n// Delete:\nfile.delete();            // returns true/false\n\n// List directory:\nFile dir = new File(\"data\");\nFile[] contents = dir.listFiles();\nif (contents != null) {\n    for (File f : contents) {\n        System.out.println(f.getName() + (f.isDirectory() ? \"/\" : \"\"));\n    }\n}\n\nNote: File class only represents paths — it does NOT read/write content. Use streams for actual I/O."
        },
        {
          name: "Writing Files – FileWriter & BufferedWriter",
          explanation: "FileWriter — write characters to a file:\ntry (FileWriter fw = new FileWriter(\"output.txt\")) {\n    fw.write(\"Hello, World!\\n\");\n    fw.write(\"Java File Handling\");\n} catch (IOException e) {\n    e.printStackTrace();\n}\n// try-with-resources auto-closes the stream!\n\nFileWriter in APPEND mode:\ntry (FileWriter fw = new FileWriter(\"output.txt\", true)) { // true = append\n    fw.write(\"\\nAppended line\");\n}\n\nBufferedWriter — more efficient (buffers writes):\ntry (BufferedWriter bw = new BufferedWriter(new FileWriter(\"students.txt\"))) {\n    bw.write(\"Name: Ravi Kumar\");\n    bw.newLine();             // OS-independent newline (\\n or \\r\\n)\n    bw.write(\"Name: Priya Sharma\");\n    bw.newLine();\n    bw.flush();               // flush buffer to disk\n}\n\nPrintWriter — formatted output:\ntry (PrintWriter pw = new PrintWriter(new FileWriter(\"scores.csv\"))) {\n    pw.println(\"Name,Score,Grade\");  // println adds newline\n    pw.printf(\"%-12s,%3d,%s%n\", \"Ravi Kumar\", 85, \"A\");\n    pw.printf(\"%-12s,%3d,%s%n\", \"Priya Sharma\", 92, \"A+\");\n}\n\nReal-world use: Saving quiz results, generating reports, logging."
        },
        {
          name: "Reading Files – FileReader & BufferedReader",
          explanation: "FileReader — read characters one by one (inefficient alone):\ntry (FileReader fr = new FileReader(\"output.txt\")) {\n    int ch;\n    while ((ch = fr.read()) != -1) {  // -1 = end of file\n        System.out.print((char) ch);\n    }\n}\n\nBufferedReader — efficient line-by-line reading:\ntry (BufferedReader br = new BufferedReader(new FileReader(\"students.txt\"))) {\n    String line;\n    int lineNum = 1;\n    while ((line = br.readLine()) != null) { // null = end of file\n        System.out.println(lineNum++ + \": \" + line);\n    }\n} catch (FileNotFoundException e) {\n    System.out.println(\"File not found!\");\n} catch (IOException e) {\n    System.out.println(\"Read error: \" + e.getMessage());\n}\n\nReading CSV file and parsing:\ntry (BufferedReader br = new BufferedReader(new FileReader(\"scores.csv\"))) {\n    String header = br.readLine(); // skip header\n    String line;\n    while ((line = br.readLine()) != null) {\n        String[] parts = line.split(\",\");\n        String name  = parts[0].trim();\n        int    score = Integer.parseInt(parts[1].trim());\n        System.out.println(name + \" scored \" + score);\n    }\n}\n\nFileInputStream/FileOutputStream: For binary files (images, PDFs):\ntry (FileInputStream fis = new FileInputStream(\"source.pdf\");\n     FileOutputStream fos = new FileOutputStream(\"copy.pdf\")) {\n    byte[] buffer = new byte[1024];\n    int bytesRead;\n    while ((bytesRead = fis.read(buffer)) != -1) {\n        fos.write(buffer, 0, bytesRead);\n    }\n}"
        }
      ]
    },

    // ─── 8. Multithreading ───────────────────────────────────────
    {
      title: "Multithreading",
      icon: "⚡",
      concepts: [
        {
          name: "Thread class & Runnable interface",
          explanation: "A thread is the smallest unit of execution. Multithreading runs multiple threads concurrently for better performance.\n\nMETHOD 1 — Extend Thread class:\nclass DownloadTask extends Thread {\n    String fileName;\n    public DownloadTask(String file) { this.fileName = file; }\n\n    @Override\n    public void run() {\n        System.out.println(\"Downloading: \" + fileName);\n        // simulate download...\n        System.out.println(\"Done: \" + fileName);\n    }\n}\n// Usage:\nDownloadTask t = new DownloadTask(\"video.mp4\");\nt.start(); // creates NEW thread and calls run()\n// t.run(); // WRONG — runs in current thread, no multithreading!\n\nMETHOD 2 — Implement Runnable (PREFERRED):\nclass DataProcessor implements Runnable {\n    String task;\n    public DataProcessor(String task) { this.task = task; }\n\n    @Override\n    public void run() {\n        System.out.println(Thread.currentThread().getName() + \": \" + task);\n    }\n}\n// Usage:\nThread t1 = new Thread(new DataProcessor(\"Process A\"), \"Worker-1\");\nThread t2 = new Thread(new DataProcessor(\"Process B\"), \"Worker-2\");\nt1.start();\nt2.start();\n\n// Lambda shorthand:\nThread t3 = new Thread(() -> System.out.println(\"Lambda thread!\"), \"Lambda-T\");\nt3.start();\n\nRunnable is preferred because your class can still extend another class."
        },
        {
          name: "Thread Lifecycle & Key Methods",
          explanation: "Thread lifecycle states:\nNEW → RUNNABLE → RUNNING → BLOCKED/WAITING → TERMINATED\n\nNEW       : Thread created, start() not called yet\nRUNNABLE  : start() called, waiting for CPU\nRUNNING   : CPU executing run()\nBLOCKED   : Waiting for monitor lock (synchronization)\nWAITING   : Waiting for notify() or join()\nTERMINATED: run() completed or exception thrown\n\nKey Methods:\nThread.sleep(ms)  — pause current thread for ms milliseconds:\ntry {\n    System.out.println(\"Sleeping...\");\n    Thread.sleep(2000); // sleep 2 seconds\n    System.out.println(\"Awake!\");\n} catch (InterruptedException e) {\n    Thread.currentThread().interrupt(); // restore interrupt flag\n}\n\njoin() — wait for another thread to finish:\nThread t = new Thread(() -> { /* long task */ });\nt.start();\nt.join(); // main thread waits here until t finishes\nSystem.out.println(\"Thread t is done\");\n\nThread info:\nThread.currentThread().getName();     // thread name\nThread.currentThread().getId();       // thread ID\nThread.currentThread().getPriority(); // 1-10, default 5\nThread.activeCount();                  // active thread count"
        },
        {
          name: "Synchronization & Thread Communication",
          explanation: "PROBLEM — Race Condition (without synchronization):\nclass Counter {\n    int count = 0;\n    void increment() { count++; } // NOT thread-safe!\n}\n// Two threads calling increment() simultaneously can corrupt count.\n\nSOLUTION — synchronized keyword:\nclass Counter {\n    int count = 0;\n    synchronized void increment() { count++; } // only one thread at a time\n    synchronized int getCount()   { return count; }\n}\n\nSynchronized bank account:\nclass BankAccount {\n    private double balance = 10000;\n\n    public synchronized boolean withdraw(double amount) {\n        if (balance >= amount) {\n            balance -= amount;\n            return true; // success\n        }\n        return false; // insufficient funds\n    }\n}\n\nThread Communication — wait() & notify():\n// Producer-Consumer Pattern:\nclass SharedBuffer {\n    private int value;\n    private boolean hasData = false;\n\n    public synchronized void produce(int val) {\n        while (hasData) wait(); // wait if already has data\n        value   = val;\n        hasData = true;\n        System.out.println(\"Produced: \" + val);\n        notify(); // wake up consumer\n    }\n\n    public synchronized int consume() {\n        while (!hasData) wait(); // wait until data available\n        hasData = false;\n        System.out.println(\"Consumed: \" + value);\n        notify(); // wake up producer\n        return value;\n    }\n}"
        }
      ]
    },

    // ─── 9. Lambda Expressions ──────────────────────────────────
    {
      title: "Lambda Expressions (Java 8)",
      icon: "🔷",
      concepts: [
        {
          name: "Lambda Syntax & Functional Interfaces",
          explanation: "Lambda = anonymous function. Concise alternative to anonymous inner classes.\n\nSyntax:\n(parameters) -> expression\n(parameters) -> { statements; return value; }\n\nFunctional Interface = interface with exactly ONE abstract method.\n@FunctionalInterface enforces this rule.\n\nExample — before Java 8 (verbose):\n@FunctionalInterface\ninterface Greet {\n    String greet(String name);\n}\n\n// Anonymous class (old way):\nGreet g = new Greet() {\n    public String greet(String name) { return \"Hello, \" + name; }\n};\n\n// Lambda (Java 8+):\nGreet g = name -> \"Hello, \" + name;\nSystem.out.println(g.greet(\"Ravi\")); // Hello, Ravi\n\nCustom functional interface:\n@FunctionalInterface\ninterface MathOp {\n    double compute(double a, double b);\n}\n\nMathOp add      = (a, b) -> a + b;\nMathOp multiply = (a, b) -> a * b;\nMathOp power    = (a, b) -> Math.pow(a, b);\n\nSystem.out.println(add.compute(10, 3));      // 13.0\nSystem.out.println(multiply.compute(4, 5));  // 20.0\nSystem.out.println(power.compute(2, 8));     // 256.0"
        },
        {
          name: "Built-in Functional Interfaces",
          explanation: "Java provides ready-to-use functional interfaces in java.util.function:\n\nPredicate<T> — takes T, returns boolean:\nPredicate<Integer> isEven     = n -> n % 2 == 0;\nPredicate<String>  isLong     = s -> s.length() > 5;\nPredicate<Integer> isSmallEven= isEven.and(n -> n < 100); // compose\nSystem.out.println(isEven.test(4));     // true\nSystem.out.println(isLong.test(\"Hi\")); // false\n\nFunction<T,R> — takes T, returns R:\nFunction<String, Integer> length    = String::length;\nFunction<Integer, String> intToStr  = n -> \"Value: \" + n;\nFunction<String, String>  composed  = intToStr.compose(length);\nSystem.out.println(length.apply(\"Hello\"));  // 5\nSystem.out.println(composed.apply(\"Java\")); // Value: 4\n\nConsumer<T> — takes T, returns nothing:\nConsumer<String> print   = System.out::println;\nConsumer<String> upper   = s -> System.out.println(s.toUpperCase());\nprint.accept(\"Hello\");  // Hello\nupper.accept(\"Hello\"); // HELLO\n\nSupplier<T> — no input, returns T:\nSupplier<String>       greeting = () -> \"Hello World!\";\nSupplier<List<String>> factory  = ArrayList::new;\nSystem.out.println(greeting.get());   // Hello World!\n\nBiFunction<T,U,R>:\nBiFunction<String, Integer, String> repeat = (s, n) -> s.repeat(n);\nSystem.out.println(repeat.apply(\"ha\", 3)); // hahaha"
        },
        {
          name: "Method References",
          explanation: "Method references are a shorthand for simple lambdas that call an existing method.\n\nSyntax: ClassName::methodName or object::methodName\n\n4 Types:\n\n1. Static method reference:\n// Lambda:         s -> Integer.parseInt(s)\n// Method ref:  Integer::parseInt\nFunction<String, Integer> parse = Integer::parseInt;\nSystem.out.println(parse.apply(\"42\")); // 42\n\n2. Instance method reference (on specific object):\n// Lambda:     s -> System.out.println(s)\n// Method ref: System.out::println\nConsumer<String> print = System.out::println;\nprint.accept(\"Hello!\"); // Hello!\n\n3. Instance method reference (on any instance of type):\n// Lambda:     s -> s.toUpperCase()\n// Method ref: String::toUpperCase\nFunction<String, String> upper = String::toUpperCase;\nSystem.out.println(upper.apply(\"java\")); // JAVA\n\n4. Constructor reference:\n// Lambda:     () -> new ArrayList<>()\n// Method ref: ArrayList::new\nSupplier<List<String>> factory = ArrayList::new;\nList<String> list = factory.get();\n\nUsing method references with collections:\nList<String> names = Arrays.asList(\"Ravi\", \"Priya\", \"Kiran\");\nnames.stream()\n     .map(String::toUpperCase)   // method ref\n     .forEach(System.out::println); // method ref"
        }
      ]
    },

    // ─── 10. Stream API ──────────────────────────────────────────
    {
      title: "Stream API (Java 8)",
      icon: "🌊",
      concepts: [
        {
          name: "Stream Creation & Pipeline",
          explanation: "Stream = sequence of elements supporting functional operations. Streams DON'T store data — they process it.\n\nStream Pipeline:\nSource → [Intermediate Ops (lazy)] → Terminal Op (triggers processing)\n\nStream Creation:\nimport java.util.stream.*;\nimport java.util.*;\n\n// From Collection:\nList<String> list = Arrays.asList(\"Java\", \"Python\", \"Go\");\nStream<String> s1 = list.stream();\n\n// From Array:\nString[] arr = {\"A\", \"B\", \"C\"};\nStream<String> s2 = Arrays.stream(arr);\n\n// Stream.of():\nStream<Integer> s3 = Stream.of(1, 2, 3, 4, 5);\n\n// Stream.iterate() — infinite, use limit:\nStream<Integer> evens = Stream.iterate(0, n -> n+2).limit(5);\nevens.forEach(System.out::print); // 0 2 4 6 8\n\n// IntStream range:\nIntStream.range(1, 6).forEach(System.out::print); // 1 2 3 4 5\n\nKey rule: A stream can only be consumed ONCE. Create a new stream for each operation chain.\nKey rule: Intermediate operations are LAZY — nothing runs until a terminal op is called."
        },
        {
          name: "filter() & map()",
          explanation: "filter(Predicate) — keep elements that match the condition:\nList<Integer> numbers = Arrays.asList(1,2,3,4,5,6,7,8,9,10);\n\n// Keep only even numbers:\nList<Integer> evens = numbers.stream()\n    .filter(n -> n % 2 == 0)\n    .collect(Collectors.toList());\nSystem.out.println(evens); // [2, 4, 6, 8, 10]\n\n// Multiple filters:\nList<String> names = Arrays.asList(\"Ravi\",\"Priya\",\"Kiran\",\"Asha\");\nList<String> filtered = names.stream()\n    .filter(n -> n.length() > 4)    // length > 4\n    .filter(n -> n.startsWith(\"P\")) // starts with P\n    .collect(Collectors.toList());\nSystem.out.println(filtered); // [Priya]\n\nmap(Function) — transform each element:\n// Convert names to uppercase:\nList<String> upper = names.stream()\n    .map(String::toUpperCase)\n    .collect(Collectors.toList());\nSystem.out.println(upper); // [RAVI, PRIYA, KIRAN, ASHA]\n\n// Get string lengths:\nList<Integer> lengths = names.stream()\n    .map(String::length)\n    .collect(Collectors.toList());\nSystem.out.println(lengths); // [4, 5, 5, 4]\n\n// Map to objects — extract field:\nList<Employee> emps = ...;\nList<String> empNames = emps.stream()\n    .map(e -> e.getName())\n    .collect(Collectors.toList());\n\n// mapToInt — for aggregate stats:\nIntSummaryStatistics stats = numbers.stream()\n    .mapToInt(Integer::intValue)\n    .summaryStatistics();\nSystem.out.println(\"Min=\" + stats.getMin() + \" Max=\" + stats.getMax()\n    + \" Avg=\" + stats.getAverage());"
        },
        {
          name: "reduce(), collect() & Sorting",
          explanation: "reduce() — combine all elements into one value:\nList<Integer> nums = Arrays.asList(1, 2, 3, 4, 5);\n\n// Sum:\nint sum = nums.stream().reduce(0, Integer::sum);\nSystem.out.println(sum); // 15\n\n// Product:\nlong product = nums.stream().reduce(1, (a, b) -> a * b);\nSystem.out.println(product); // 120\n\n// String join via reduce:\nList<String> words = Arrays.asList(\"Java\", \"is\", \"awesome\");\nString sentence = words.stream()\n    .reduce(\"\", (a, b) -> a.isEmpty() ? b : a + \" \" + b);\nSystem.out.println(sentence); // Java is awesome\n\ncollect() — gather results using Collectors:\nimport java.util.stream.Collectors;\n\n// To List:\nList<String> list = stream.collect(Collectors.toList());\n\n// Join strings:\nString joined = names.stream().collect(Collectors.joining(\", \", \"[\", \"]\"));\nSystem.out.println(joined); // [Ravi, Priya, Kiran, Asha]\n\n// Group by department:\nMap<String, List<Employee>> byDept = emps.stream()\n    .collect(Collectors.groupingBy(Employee::getDepartment));\n\n// Count per group:\nMap<String, Long> countByDept = emps.stream()\n    .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()));\n\nsorted(), distinct(), limit(), skip():\nnumbers.stream()\n    .distinct()    // remove duplicates\n    .sorted()      // natural ascending order\n    .limit(5)      // take only 5\n    .forEach(System.out::println);\n\n// Sorted by custom comparator:\nemps.stream()\n    .sorted(Comparator.comparingDouble(Employee::getSalary).reversed())\n    .forEach(e -> System.out.println(e.getName() + \" ₹\" + e.getSalary()));\n\nfindFirst(), anyMatch(), count():\nOptional<Integer> first = nums.stream().filter(n->n>3).findFirst();\nfirst.ifPresent(System.out::println); // 4\nboolean anyNeg  = nums.stream().anyMatch(n -> n < 0); // false\nlong count      = nums.stream().filter(n -> n%2==0).count(); // 2"
        }
      ]
    }

  ]  // end sections
};

// ══════════════════════════════════════════════════════════════
// Seed function
// ══════════════════════════════════════════════════════════════
async function seedJavaMediumPhase() {
  const TOPIC_ID = 414; // Core Java Implementation

  console.log('══════════════════════════════════════════════');
  console.log(' Seeding: Core Java Implementation (Medium)   ');
  console.log(' Topic ID: ' + TOPIC_ID);
  console.log('══════════════════════════════════════════════');

  try {
    const jsonContent = JSON.stringify(javaMediumContent);

    // Check if explanation content already exists
    const existing = await pool.query(
      `SELECT id FROM content WHERE topic_id = $1 AND material_type = 'explanation'`,
      [TOPIC_ID]
    );

    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE content SET content = $1 WHERE topic_id = $2 AND material_type = 'explanation'`,
        [jsonContent, TOPIC_ID]
      );
      console.log('✅ Updated existing explanation content for topic ' + TOPIC_ID);
    } else {
      await pool.query(
        `INSERT INTO content (topic_id, material_type, content) VALUES ($1, 'explanation', $2)`,
        [TOPIC_ID, jsonContent]
      );
      console.log('✅ Inserted new explanation content for topic ' + TOPIC_ID);
    }

    const totalConcepts = javaMediumContent.sections.reduce(
      (acc, section) => acc + section.concepts.length, 0
    );
    console.log('\nSummary:');
    javaMediumContent.sections.forEach((s, i) => {
      console.log(`  ${i + 1}. ${s.icon} ${s.title} — ${s.concepts.length} concepts`);
    });
    console.log(`\n📊 Total: ${javaMediumContent.sections.length} sections, ${totalConcepts} concepts`);

  } catch (err) {
    console.error('❌ Error:', err.message);
    console.error(err.stack);
  } finally {
    await pool.end();
  }
}

seedJavaMediumPhase();
