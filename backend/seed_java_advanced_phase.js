/**
 * Seed script: Advanced Java Architecture Phase
 * Topic ID: 415 — "Advanced Java Architecture"
 * Domain:   2  — Java
 *
 * Run: node seed_java_advanced_phase.js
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

// ══════════════════════════════════════════════════════════════════
// ADVANCED JAVA ARCHITECTURE PHASE — 10 Topics
// ══════════════════════════════════════════════════════════════════
const javaAdvancedContent = {
  sections: [

    // ─── 1. Java Concurrency & Multithreading (Advanced) ─────────
    {
      title: "Java Concurrency & Multithreading (Advanced)",
      icon: "⚡",
      concepts: [
        {
          name: "Thread Pools & Executor Framework",
          explanation: "Creating new threads manually is expensive. Thread pools reuse a fixed number of threads to execute many tasks.\n\nExecutorService — the standard way to manage thread pools:\nimport java.util.concurrent.*;\n\n// Fixed pool — exactly N threads:\nExecutorService pool = Executors.newFixedThreadPool(4);\n\n// Submit tasks:\nfor (int i = 1; i <= 10; i++) {\n    final int taskId = i;\n    pool.submit(() -> {\n        System.out.println(Thread.currentThread().getName() + \" → Task \" + taskId);\n        Thread.sleep(500); // simulate work\n    });\n}\n\npool.shutdown();         // stop accepting new tasks\npool.awaitTermination(30, TimeUnit.SECONDS); // wait for completion\n\nTypes of thread pools:\n// 1. Fixed — stable, bounded:\nExecutorService fixed = Executors.newFixedThreadPool(4);\n\n// 2. Cached — grows as needed, recycles idle threads:\nExecutorService cached = Executors.newCachedThreadPool();\n\n// 3. Single — exactly one background thread:\nExecutorService single = Executors.newSingleThreadExecutor();\n\n// 4. Scheduled — run tasks after delay or periodically:\nScheduledExecutorService sched = Executors.newScheduledThreadPool(2);\nsched.scheduleAtFixedRate(() -> System.out.println(\"Heartbeat\"),\n    0, 1, TimeUnit.SECONDS); // every 1 second\n\nFuture<T> — get result from async task:\nFuture<Integer> future = pool.submit(() -> {\n    Thread.sleep(1000);\n    return 42;\n});\nSystem.out.println(\"Working...\");\nint result = future.get(); // blocks until done\nSystem.out.println(\"Result: \" + result); // Result: 42"
        },
        {
          name: "CompletableFuture",
          explanation: "CompletableFuture enables non-blocking asynchronous programming with chaining, combining, and error handling.\n\nBasic usage:\nimport java.util.concurrent.CompletableFuture;\n\n// Async task:\nCompletableFuture<String> future = CompletableFuture.supplyAsync(() -> {\n    Thread.sleep(1000); // simulate API call\n    return \"Data from API\";\n});\n\n// Chain transformation (non-blocking):\nCompletableFuture<Integer> lengthFuture = future\n    .thenApply(data -> data.length());\n\n// Side effect on result:\nfuture.thenAccept(data -> System.out.println(\"Got: \" + data));\n\n// Blocking wait for result:\nString result = future.get();\n\nChaining multiple async steps:\nCompletableFuture.supplyAsync(() -> fetchUser(userId))           // step 1\n    .thenApply(user -> enrichWithProfile(user))                  // step 2\n    .thenApply(user -> convertToDto(user))                       // step 3\n    .thenAccept(dto -> sendResponse(dto))                        // step 4\n    .exceptionally(ex -> { handleError(ex); return null; });     // error\n\nCombining futures:\nCompletableFuture<String> apiA = CompletableFuture.supplyAsync(() -> callApiA());\nCompletableFuture<String> apiB = CompletableFuture.supplyAsync(() -> callApiB());\n\n// Wait for both:\nCompletableFuture<Void> both = CompletableFuture.allOf(apiA, apiB);\nboth.join();\nString combined = apiA.join() + apiB.join();\n\n// Use whichever finishes first:\nCompletableFuture<Object> fastest = CompletableFuture.anyOf(apiA, apiB);\nSystem.out.println(fastest.get());"
        },
        {
          name: "Locks, Deadlocks & Concurrent Collections",
          explanation: "ReentrantLock — more flexible than synchronized:\nimport java.util.concurrent.locks.*;\n\nReentrantLock lock = new ReentrantLock();\n\npublic void transfer(double amount) {\n    lock.lock();      // acquire lock\n    try {\n        // critical section\n        balance -= amount;\n    } finally {\n        lock.unlock(); // ALWAYS unlock in finally!\n    }\n}\n\n// tryLock — acquire without blocking:\nif (lock.tryLock(500, TimeUnit.MILLISECONDS)) {\n    try { doWork(); }\n    finally { lock.unlock(); }\n} else {\n    System.out.println(\"Could not acquire lock\");\n}\n\nReadWriteLock — multiple readers OR one writer:\nReadWriteLock rwLock = new ReentrantReadWriteLock();\ncache.get → rwLock.readLock().lock()   // many threads read\ncache.put → rwLock.writeLock().lock()  // only one writes\n\nDeadlock — two threads each hold a lock the other needs:\n// Thread 1: locks A then waits for B\n// Thread 2: locks B then waits for A → DEADLOCK!\n// Prevention: always acquire locks in the same order.\n\nConcurrent Collections (thread-safe, no sync needed):\nConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();\nmap.put(\"key\", 1);\nmap.computeIfAbsent(\"key2\", k -> 0);\nmap.merge(\"key\", 1, Integer::sum);  // atomic increment\n\nCopyOnWriteArrayList<String> cowList = new CopyOnWriteArrayList<>();\n// Safe for concurrent iteration + writes\n\nBlockingQueue<Task> queue = new LinkedBlockingQueue<>(100);\nqueue.put(task);  // blocks if full\nqueue.take();     // blocks if empty — used in producer-consumer"
        },
        {
          name: "Fork/Join Framework",
          explanation: "Fork/Join splits a large task into smaller subtasks and runs them in parallel using work-stealing.\n\nRecursiveTask<V> — returns a result:\nimport java.util.concurrent.*;\n\nclass SumTask extends RecursiveTask<Long> {\n    long[] arr;\n    int from, to;\n    static final int THRESHOLD = 10_000;\n\n    SumTask(long[] arr, int from, int to) {\n        this.arr = arr; this.from = from; this.to = to;\n    }\n\n    @Override\n    protected Long compute() {\n        if (to - from <= THRESHOLD) {\n            // Small enough — compute directly:\n            long sum = 0;\n            for (int i = from; i < to; i++) sum += arr[i];\n            return sum;\n        }\n        // Fork — split into two halves:\n        int mid = (from + to) / 2;\n        SumTask left  = new SumTask(arr, from, mid);\n        SumTask right = new SumTask(arr, mid, to);\n        left.fork();                    // async execute left\n        long rightResult = right.compute(); // compute right directly\n        long leftResult  = left.join(); // wait for left\n        return leftResult + rightResult;\n    }\n}\n\n// Run:\nlong[] data = new long[1_000_000];\nArrays.fill(data, 1L);\n\nForkJoinPool fjPool = new ForkJoinPool();\nlong total = fjPool.invoke(new SumTask(data, 0, data.length));\nSystem.out.println(\"Sum: \" + total); // 1000000\n\nParallel Streams use Fork/Join internally:\nlong sum = LongStream.rangeClosed(1, 1_000_000)\n    .parallel()      // uses ForkJoinPool.commonPool()\n    .sum();\nSystem.out.println(sum); // 500000500000"
        }
      ]
    },

    // ─── 2. JVM Internals & Memory Management ─────────────────────
    {
      title: "JVM Internals & Memory Management",
      icon: "🧠",
      concepts: [
        {
          name: "JVM Architecture & Runtime Areas",
          explanation: "The JVM (Java Virtual Machine) executes Java bytecode. It has these key components:\n\n1. CLASS LOADER SUBSYSTEM:\n   • Loading   — reads .class files from disk/JAR\n   • Linking   — verification, preparation, resolution\n   • Initialization — runs static blocks and initializers\n\n   Hierarchy:\n   Bootstrap ClassLoader → Extension ClassLoader → Application ClassLoader\n\n2. RUNTIME DATA AREAS:\n\n   Heap (shared by all threads):\n   • Where all objects live\n   • Divided: Young Generation → Survivor → Old Generation\n   • Garbage Collector runs here\n\n   Stack (per thread):\n   • Stores stack frames (local variables, method calls)\n   • LIFO — frame pushed on method call, popped on return\n   • StackOverflowError = too deep recursion\n\n   Method Area (Metaspace in Java 8+):\n   • Class metadata, static variables, constant pool\n\n   PC Register:\n   • Current instruction pointer per thread\n\n3. EXECUTION ENGINE:\n   • Interpreter — executes bytecode line by line (slow)\n   • JIT Compiler — compiles hot methods to native machine code (fast)\n   • GC — frees unused heap memory\n\nExample — class loading:\nClass<?> clazz = Class.forName(\"com.example.MyClass\"); // triggers loading\nSystem.out.println(clazz.getClassLoader()); // AppClassLoader"
        },
        {
          name: "Heap, Stack & Memory Leak Prevention",
          explanation: "HEAP MEMORY — object storage:\n\nYoung Generation:\n  Eden Space   — all new objects start here\n  Survivor S0/S1 — objects that survived one GC\n  ↓ after N GC cycles\nOld Generation (Tenured):\n  Long-living objects (cached data, static state)\n  ↓ when full → Full GC (stop the world)\n\nHeap sizing JVM flags:\n-Xms512m   — initial heap size\n-Xmx2g     — maximum heap size\n-Xmn256m   — young generation size\n\nSTACK MEMORY — per-thread execution:\nEach method call = one stack frame containing:\n• Local primitive variables (stored directly)\n• References to heap objects\n• Return address\n\nStack size:\n-Xss512k   — thread stack size\n\nMEMORY LEAKS in Java — common causes:\n\n1. Static collections holding references:\nstatic Map<String, Object> cache = new HashMap<>();\n// Objects never removed → grows forever → OutOfMemoryError\n\n2. Unclosed resources:\nConnection conn = DriverManager.getConnection(url);\n// conn never closed → connection leak!\n// Fix: use try-with-resources\n\n3. Inner class holding outer reference:\nclass Outer {\n    class Inner { } // holds implicit ref to Outer!\n    // Fix: use static inner class\n    static class StaticInner { } // no implicit ref\n}\n\n4. Listeners not removed:\nbutton.addActionListener(listener);\n// listener not removed → listener + its refs leaked\n// Fix: button.removeActionListener(listener) when done"
        },
        {
          name: "Class Loader System & Bytecode",
          explanation: "Java uses a hierarchical, delegation-model class loading:\n\nBootstrap ClassLoader (JVM built-in, written in C++):\n• Loads: java.lang.*, java.util.*, java.io.*\n• Returns null when asked its identity\n\nExtension/Platform ClassLoader:\n• Loads: javax.*, jdk extensions\n• Located in $JAVA_HOME/lib/ext\n\nApplication ClassLoader:\n• Loads: your classes from classpath\n• Most commonly used\n\nDelegation Model:\nWhen loading class X:\n1. AppLoader → delegates to ExtLoader\n2. ExtLoader → delegates to BootstrapLoader\n3. BootstrapLoader loads if found, else returns to ExtLoader\n4. ExtLoader loads if found, else returns to AppLoader\n5. AppLoader loads from classpath, throws ClassNotFoundException if missing\n\nCustom ClassLoader example:\nclass HotReloadClassLoader extends ClassLoader {\n    @Override\n    protected Class<?> findClass(String name) throws ClassNotFoundException {\n        byte[] bytes = loadBytesFromDisk(name); // read .class file\n        return defineClass(name, bytes, 0, bytes.length);\n    }\n}\n// Used in: Spring DevTools, Tomcat multi-app isolation, OSGi\n\nBytecode inspection:\njavap -c MyClass.class          // disassemble bytecode\njavap -verbose MyClass.class    // full constant pool + flags"
        }
      ]
    },

    // ─── 3. Garbage Collection Deep Dive ──────────────────────────
    {
      title: "Garbage Collection Deep Dive",
      icon: "♻️",
      concepts: [
        {
          name: "GC Algorithms – Mark & Sweep, Generational GC",
          explanation: "Garbage Collection automatically reclaims heap memory of unreachable objects.\n\nMARK & SWEEP:\nPhase 1 — Mark: traverse all live objects from GC roots (stack refs, static fields, JNI refs)\nPhase 2 — Sweep: reclaim memory of unmarked (dead) objects\nPhase 3 — Compact: move live objects together (some GCs)\n\nGC ROOTS — starting points for reachability:\n• Local variables in stack frames\n• Static variables\n• Active thread objects\n• JNI global references\n\nGENERATIONAL HYPOTHESIS: most objects die young.\n\nMinor GC (fast, ~ms):\n• Cleans Eden + Survivor spaces\n• Surviving objects age up\n\nMajor/Full GC (slow, STW — Stop The World):\n• Cleans Old Generation\n• Pauses ALL application threads\n• Bad for latency-sensitive apps\n\nGenerational layout:\n|← Young Gen (Eden + S0/S1) →|← Old Gen →|← Metaspace →|\n\nObject lifecycle:\nEden (new) → [Minor GC] → Survivor S0 → [Minor GC] → Survivor S1\n→ [after threshold age, default 15] → Old Gen\n→ [Full GC] → freed\n\nMaking object eligible for GC:\nSomeClass obj = new SomeClass();\nobj = null;           // eligible now (if no other refs)\nSystem.gc();          // suggest GC (not guaranteed!)"
        },
        {
          name: "G1, ZGC & GC Tuning",
          explanation: "SERIAL GC (default for small apps):\n• Single-threaded, stop-the-world\n• Flag: -XX:+UseSerialGC\n• Use: single-core, small heap (<4GB)\n\nPARALLEL GC (throughput focused):\n• Multi-threaded minor GC\n• Flag: -XX:+UseParallelGC\n• Use: batch processing, throughput-first apps\n\nG1 GC (Garbage First — recommended default Java 9+):\n• Splits heap into equal-sized regions (512KB–32MB)\n• Collects regions with most garbage first\n• Aims to meet pause time target\n• Flag: -XX:+UseG1GC -XX:MaxGCPauseMillis=200\n• Use: large heaps (>4GB), balanced throughput + latency\n\nZGC (Java 11+ — ultra-low latency):\n• Concurrent — runs mostly while app runs, <10ms pauses\n• Handles multi-terabyte heaps\n• Flag: -XX:+UseZGC\n• Use: latency-critical (trading, real-time, microservices)\n\nShenandoah GC:\n• Like ZGC — concurrent, ultra-low pause\n• Flag: -XX:+UseShenandoahGC\n\nGC TUNING FLAGS:\n# Heap sizes:\n-Xms2g -Xmx4g\n\n# Young generation:\n-XX:NewRatio=3        # Old:Young = 3:1\n-XX:SurvivorRatio=8   # Eden:Survivor = 8:1\n\n# G1 specific:\n-XX:MaxGCPauseMillis=200   # pause target\n-XX:G1HeapRegionSize=16m   # region size\n\n# GC logging (Java 11+):\n-Xlog:gc*:file=gc.log:time,uptime:filecount=5,filesize=20m\n\nMEMORY PROFILING tools:\n• jconsole, jvisualvm, JMC (Java Mission Control)\n• -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=heap.hprof"
        }
      ]
    },

    // ─── 4. Design Patterns ────────────────────────────────────────
    {
      title: "Design Patterns (Enterprise Level)",
      icon: "🏛️",
      concepts: [
        {
          name: "Creational Patterns – Singleton, Factory, Builder",
          explanation: "SINGLETON — one instance globally:\npublic class DatabasePool {\n    private static volatile DatabasePool instance;\n    private final List<Connection> connections = new ArrayList<>();\n\n    private DatabasePool() { /* private — no direct instantiation */ }\n\n    public static DatabasePool getInstance() {\n        if (instance == null) {\n            synchronized (DatabasePool.class) {\n                if (instance == null)         // double-checked locking\n                    instance = new DatabasePool();\n            }\n        }\n        return instance;\n    }\n}\nDatabasePool pool = DatabasePool.getInstance();\n\nFACTORY — create objects without specifying exact class:\ninterface Notification {\n    void send(String msg);\n}\nclass EmailNotification  implements Notification { public void send(String m) { System.out.println(\"Email: \" + m); } }\nclass SMSNotification    implements Notification { public void send(String m) { System.out.println(\"SMS: \" + m); } }\nclass PushNotification   implements Notification { public void send(String m) { System.out.println(\"Push: \" + m); } }\n\nclass NotificationFactory {\n    public static Notification create(String type) {\n        return switch (type.toLowerCase()) {\n            case \"email\" -> new EmailNotification();\n            case \"sms\"   -> new SMSNotification();\n            case \"push\"  -> new PushNotification();\n            default      -> throw new IllegalArgumentException(\"Unknown: \" + type);\n        };\n    }\n}\nNotification n = NotificationFactory.create(\"email\");\nn.send(\"Hello!\"); // Email: Hello!\n\nBUILDER — construct complex objects step by step:\npublic class HttpRequest {\n    private final String url, method, body;\n    private final Map<String, String> headers;\n    private final int timeout;\n\n    private HttpRequest(Builder b) {\n        this.url = b.url; this.method = b.method;\n        this.body = b.body; this.headers = b.headers; this.timeout = b.timeout;\n    }\n\n    public static class Builder {\n        private String url, method = \"GET\", body = \"\";\n        private Map<String, String> headers = new HashMap<>();\n        private int timeout = 30;\n\n        public Builder url(String url)            { this.url = url; return this; }\n        public Builder method(String method)      { this.method = method; return this; }\n        public Builder body(String body)          { this.body = body; return this; }\n        public Builder header(String k, String v) { headers.put(k,v); return this; }\n        public Builder timeout(int secs)          { this.timeout = secs; return this; }\n        public HttpRequest build()                { return new HttpRequest(this); }\n    }\n}\n\n// Usage:\nHttpRequest req = new HttpRequest.Builder()\n    .url(\"https://api.example.com/users\")\n    .method(\"POST\")\n    .header(\"Content-Type\", \"application/json\")\n    .body(\"{\\\"name\\\":\\\"Ravi\\\"}\")\n    .timeout(60)\n    .build();"
        },
        {
          name: "Behavioral Patterns – Observer, Strategy, Decorator",
          explanation: "OBSERVER — subscribe to events (publish-subscribe):\ninterface EventListener { void onEvent(String event, Object data); }\n\nclass EventBus {\n    private Map<String, List<EventListener>> listeners = new HashMap<>();\n\n    public void subscribe(String event, EventListener l) {\n        listeners.computeIfAbsent(event, k -> new ArrayList<>()).add(l);\n    }\n    public void publish(String event, Object data) {\n        listeners.getOrDefault(event, List.of()).forEach(l -> l.onEvent(event, data));\n    }\n}\n// Usage:\nEventBus bus = new EventBus();\nbus.subscribe(\"ORDER_PLACED\", (e,d) -> System.out.println(\"Email sent for: \" + d));\nbus.subscribe(\"ORDER_PLACED\", (e,d) -> System.out.println(\"Stock updated: \" + d));\nbus.publish(\"ORDER_PLACED\", \"Order#1001\"); // both listeners fire\n\nSTRATEGY — swap algorithm at runtime:\ninterface SortStrategy {\n    void sort(int[] data);\n}\nclass BubbleSort   implements SortStrategy { public void sort(int[] d) { /* bubble */ } }\nclass QuickSort    implements SortStrategy { public void sort(int[] d) { /* quick  */ } }\nclass MergeSort    implements SortStrategy { public void sort(int[] d) { /* merge  */ } }\n\nclass DataSorter {\n    private SortStrategy strategy;\n    public void setStrategy(SortStrategy s) { this.strategy = s; }\n    public void sort(int[] data) { strategy.sort(data); }\n}\nDataSorter sorter = new DataSorter();\nsorter.setStrategy(new QuickSort());     // swap at runtime\nsorter.sort(arr);\n\nDECORATOR — add behaviour without changing class:\ninterface Coffee { String getDescription(); double getCost(); }\nclass SimpleCoffee implements Coffee {\n    public String getDescription() { return \"Coffee\"; }\n    public double getCost() { return 30.0; }\n}\nabstract class CoffeeDecorator implements Coffee {\n    protected Coffee coffee;\n    CoffeeDecorator(Coffee c) { this.coffee = c; }\n}\nclass MilkDecorator extends CoffeeDecorator {\n    MilkDecorator(Coffee c) { super(c); }\n    public String getDescription() { return coffee.getDescription() + \", Milk\"; }\n    public double getCost() { return coffee.getCost() + 10.0; }\n}\nclass SugarDecorator extends CoffeeDecorator {\n    SugarDecorator(Coffee c) { super(c); }\n    public String getDescription() { return coffee.getDescription() + \", Sugar\"; }\n    public double getCost() { return coffee.getCost() + 5.0; }\n}\n// Usage:\nCoffee c = new SugarDecorator(new MilkDecorator(new SimpleCoffee()));\nSystem.out.println(c.getDescription() + \" = ₹\" + c.getCost());\n// Coffee, Milk, Sugar = ₹45.0"
        },
        {
          name: "Structural Patterns – Adapter, MVC",
          explanation: "ADAPTER — make incompatible interfaces work together:\n// Legacy payment system:\nclass LegacyPayment {\n    public boolean processPayment(String cardNum, int amount, String currency) {\n        System.out.println(\"Legacy: charging \" + amount + \" \" + currency);\n        return true;\n    }\n}\n\n// Modern interface your app expects:\ninterface PaymentGateway {\n    boolean charge(PaymentRequest request);\n}\n\n// Adapter bridges the two:\nclass LegacyPaymentAdapter implements PaymentGateway {\n    private LegacyPayment legacy = new LegacyPayment();\n\n    @Override\n    public boolean charge(PaymentRequest req) {\n        return legacy.processPayment(\n            req.getCardNumber(), (int) req.getAmount(), req.getCurrency()\n        );\n    }\n}\n\n// Use adapter with modern interface:\nPaymentGateway gateway = new LegacyPaymentAdapter();\ngateway.charge(new PaymentRequest(\"4111111111111111\", 500.0, \"INR\"));\n\nMVC PATTERN — separate concerns:\n// Model — business data and logic:\nclass Product {\n    private String name; private double price; private int stock;\n    // getters, setters, business methods\n    public boolean isAvailable() { return stock > 0; }\n}\n\n// View — display (UI layer):\nclass ProductView {\n    public void displayProduct(Product p) {\n        System.out.printf(\"%-20s ₹%.2f  %s%n\",\n            p.getName(), p.getPrice(),\n            p.isAvailable() ? \"In Stock\" : \"Out of Stock\");\n    }\n}\n\n// Controller — handles requests, updates model, chooses view:\nclass ProductController {\n    private Product model;\n    private ProductView view;\n\n    ProductController(Product m, ProductView v) { model=m; view=v; }\n\n    public void updatePrice(double price) { model.setPrice(price); }\n    public void render() { view.displayProduct(model); }\n}\n\n// Used heavily in Spring MVC, Android, desktop apps."
        }
      ]
    },

    // ─── 5. Java Reflection API ────────────────────────────────────
    {
      title: "Java Reflection API",
      icon: "🔍",
      concepts: [
        {
          name: "Inspecting Classes at Runtime",
          explanation: "Reflection allows inspecting and manipulating classes, methods, and fields at runtime — even private ones.\n\nimport java.lang.reflect.*;\n\nClass<?> clazz = Class.forName(\"com.example.Employee\");\n// OR:\nClass<Employee> clazz = Employee.class;\n// OR:\nEmployee emp = new Employee();\nClass<?> clazz = emp.getClass();\n\n// Class info:\nSystem.out.println(clazz.getName());         // com.example.Employee\nSystem.out.println(clazz.getSimpleName());   // Employee\nSystem.out.println(clazz.getSuperclass());   // class java.lang.Object\nSystem.out.println(Arrays.toString(clazz.getInterfaces())); // [Serializable]\n\n// Fields:\nField[] publicFields = clazz.getFields();          // public only\nField[] allFields    = clazz.getDeclaredFields();   // all, incl. private\nfor (Field f : allFields) {\n    System.out.println(f.getName() + \" : \" + f.getType().getSimpleName());\n}\n\n// Methods:\nMethod[] methods = clazz.getDeclaredMethods();\nfor (Method m : methods) {\n    System.out.println(m.getName() + \"(\" +\n        Arrays.stream(m.getParameterTypes())\n              .map(Class::getSimpleName)\n              .collect(Collectors.joining(\", \")) + \")\");\n}\n\n// Constructors:\nConstructor<?>[] ctors = clazz.getDeclaredConstructors();\nfor (Constructor<?> c : ctors) {\n    System.out.println(\"Constructor: \" + c.getParameterCount() + \" params\");\n}"
        },
        {
          name: "Dynamic Object Creation & Private Access",
          explanation: "DYNAMIC OBJECT CREATION — create instances without knowing class at compile time:\n// Load class by name (used in frameworks, plugins):\nClass<?> clazz = Class.forName(\"com.example.Dog\");\n\n// Create instance (calls no-arg constructor):\nObject dog = clazz.getDeclaredConstructor().newInstance();\n\n// Invoke method on the created object:\nMethod speak = clazz.getMethod(\"speak\");\nspeak.invoke(dog); // prints whatever Dog.speak() does\n\n// Constructor with arguments:\nConstructor<?> ctor = clazz.getConstructor(String.class, int.class);\nObject dog2 = ctor.newInstance(\"Buddy\", 3);\n\nACCESSING PRIVATE MEMBERS — bypassing access control:\nclass BankAccount {\n    private double balance = 10000.0;\n    private String pin = \"1234\";\n    private boolean verifyPin(String input) { return pin.equals(input); }\n}\n\n// Read private field:\nBankAccount acc = new BankAccount();\nField balanceField = BankAccount.class.getDeclaredField(\"balance\");\nbalanceField.setAccessible(true);   // bypass private!\ndouble bal = (double) balanceField.get(acc);\nSystem.out.println(\"Balance: \" + bal); // Balance: 10000.0\n\n// Modify private field:\nbalanceField.set(acc, 99999.0);\n\n// Invoke private method:\nMethod verifyMethod = BankAccount.class.getDeclaredMethod(\"verifyPin\", String.class);\nverifyMethod.setAccessible(true);\nboolean ok = (boolean) verifyMethod.invoke(acc, \"1234\");\nSystem.out.println(\"Pin valid: \" + ok); // true\n\nAnnotation inspection (used by Spring, JUnit, Hibernate):\nAnnotation[] annotations = method.getAnnotations();\nif (method.isAnnotationPresent(Override.class)) { ... }\nOverride ann = method.getAnnotation(Override.class);"
        }
      ]
    },

    // ─── 6. Java Networking ────────────────────────────────────────
    {
      title: "Java Networking",
      icon: "🌐",
      concepts: [
        {
          name: "Socket Programming – TCP Client-Server",
          explanation: "Sockets enable network communication between processes over TCP/IP.\n\nTCP SERVER (accepts connections):\nimport java.net.*;\nimport java.io.*;\n\nclass ChatServer {\n    public static void main(String[] args) throws IOException {\n        ServerSocket server = new ServerSocket(8080);\n        System.out.println(\"Server listening on port 8080...\");\n\n        while (true) {\n            Socket client = server.accept(); // blocks until client connects\n            System.out.println(\"Client connected: \" + client.getInetAddress());\n\n            // Handle each client in its own thread:\n            new Thread(() -> handleClient(client)).start();\n        }\n    }\n\n    static void handleClient(Socket socket) {\n        try (BufferedReader reader = new BufferedReader(\n                 new InputStreamReader(socket.getInputStream()));\n             PrintWriter writer = new PrintWriter(\n                 socket.getOutputStream(), true)) {\n\n            String line;\n            while ((line = reader.readLine()) != null) {\n                System.out.println(\"Received: \" + line);\n                writer.println(\"Echo: \" + line); // send back\n            }\n        } catch (IOException e) { e.printStackTrace(); }\n    }\n}\n\nTCP CLIENT (connects to server):\nclass ChatClient {\n    public static void main(String[] args) throws IOException {\n        Socket socket = new Socket(\"localhost\", 8080);\n        PrintWriter  out = new PrintWriter(socket.getOutputStream(), true);\n        BufferedReader in = new BufferedReader(\n            new InputStreamReader(socket.getInputStream()));\n\n        out.println(\"Hello, Server!\");\n        System.out.println(in.readLine()); // Echo: Hello, Server!\n\n        socket.close();\n    }\n}"
        },
        {
          name: "UDP & HTTP Connections",
          explanation: "UDP — connectionless, fast, no delivery guarantee:\nimport java.net.*;\n\n// UDP Server:\nDatagramSocket server = new DatagramSocket(9090);\nbyte[] buf = new byte[1024];\nDatagramPacket packet = new DatagramPacket(buf, buf.length);\nserver.receive(packet);  // blocks\nString msg = new String(packet.getData(), 0, packet.getLength());\nSystem.out.println(\"UDP received: \" + msg);\n\n// UDP Client:\nDatagramSocket client = new DatagramSocket();\nbyte[] data = \"Hello UDP\".getBytes();\nInetAddress addr = InetAddress.getByName(\"localhost\");\nDatagramPacket send = new DatagramPacket(data, data.length, addr, 9090);\nclient.send(send);\nclient.close();\n\nHTTP Connection (Java built-in HttpClient — Java 11+):\nimport java.net.http.*;\nimport java.net.URI;\n\nHttpClient client = HttpClient.newHttpClient();\n\n// GET request:\nHttpRequest request = HttpRequest.newBuilder()\n    .uri(URI.create(\"https://api.github.com/users/torvalds\"))\n    .header(\"Accept\", \"application/json\")\n    .GET()\n    .build();\n\nHttpResponse<String> response = client.send(\n    request, HttpResponse.BodyHandlers.ofString()\n);\nSystem.out.println(\"Status: \" + response.statusCode());\nSystem.out.println(\"Body:   \" + response.body());\n\n// Async GET:\nclient.sendAsync(request, HttpResponse.BodyHandlers.ofString())\n    .thenApply(HttpResponse::body)\n    .thenAccept(System.out::println)\n    .join();\n\n// POST request:\nHttpRequest post = HttpRequest.newBuilder()\n    .uri(URI.create(\"https://api.example.com/users\"))\n    .header(\"Content-Type\", \"application/json\")\n    .POST(HttpRequest.BodyPublishers.ofString(\"{\\\"name\\\":\\\"Ravi\\\"}\"))\n    .build();"
        }
      ]
    },

    // ─── 7. Java NIO ───────────────────────────────────────────────
    {
      title: "Java NIO (Non-Blocking IO)",
      icon: "🚀",
      concepts: [
        {
          name: "Channels, Buffers & Selectors",
          explanation: "NIO (New IO) provides higher-performance, non-blocking IO compared to classic java.io streams.\n\nKey concepts:\n• Channel — two-way data connection (vs Stream's one-way)\n• Buffer  — data container (always read from/written to a buffer)\n• Selector — monitor multiple channels with one thread\n\nFILE CHANNEL — read file with Buffer:\nimport java.nio.*;\nimport java.nio.channels.*;\nimport java.nio.file.*;\n\n// Read entire file:\nbyte[] bytes = Files.readAllBytes(Path.of(\"students.txt\"));\nString content = Files.readString(Path.of(\"students.txt\"));  // Java 11+\n\n// Write file:\nFiles.writeString(Path.of(\"output.txt\"), \"Hello NIO!\");\nFiles.write(Path.of(\"output.txt\"), \"Appended\".getBytes(),\n    StandardOpenOption.APPEND);\n\n// Copy files:\nFiles.copy(Path.of(\"src.txt\"), Path.of(\"dst.txt\"),\n    StandardCopyOption.REPLACE_EXISTING);\n\n// FileChannel with ByteBuffer:\ntry (FileChannel channel = FileChannel.open(Path.of(\"data.bin\"),\n        StandardOpenOption.READ)) {\n    ByteBuffer buf = ByteBuffer.allocate(1024);\n    while (channel.read(buf) != -1) {\n        buf.flip();      // switch to read mode\n        while (buf.hasRemaining()) {\n            System.out.print((char) buf.get());\n        }\n        buf.clear();     // switch back to write mode\n    }\n}\n\nSELECTOR — single thread managing multiple connections:\nSelector selector = Selector.open();\nServerSocketChannel serverCh = ServerSocketChannel.open();\nserverCh.bind(new InetSocketAddress(8080));\nserverCh.configureBlocking(false);  // non-blocking!\nserverCh.register(selector, SelectionKey.OP_ACCEPT);\n\nwhile (true) {\n    selector.select(); // blocks until at least one channel ready\n    Set<SelectionKey> keys = selector.selectedKeys();\n    for (SelectionKey key : keys) {\n        if (key.isAcceptable()) { /* accept new connection */ }\n        if (key.isReadable())   { /* read data from channel */ }\n    }\n    keys.clear();\n}"
        },
        {
          name: "Asynchronous IO (AsynchronousFileChannel)",
          explanation: "Asynchronous IO operations complete in the background and notify via callbacks or Futures.\n\nAsynchronousFileChannel — non-blocking file reads/writes:\nimport java.nio.channels.*;\nimport java.nio.file.*;\n\n// Async READ with CompletionHandler callback:\nAsynchronousFileChannel channel = AsynchronousFileChannel.open(\n    Path.of(\"bigfile.dat\"), StandardOpenOption.READ);\n\nByteBuffer buffer = ByteBuffer.allocate(1024);\n\nchannel.read(buffer, 0, buffer, new CompletionHandler<Integer, ByteBuffer>() {\n    @Override\n    public void completed(Integer bytesRead, ByteBuffer attachment) {\n        System.out.println(\"Read \" + bytesRead + \" bytes\");\n        attachment.flip();\n        // process data in attachment...\n    }\n    @Override\n    public void failed(Throwable exc, ByteBuffer attachment) {\n        System.err.println(\"Read failed: \" + exc.getMessage());\n    }\n});\n\n// Async READ with Future:\nFuture<Integer> future = channel.read(buffer, 0);\nSystem.out.println(\"Doing other work while reading...\");\nint bytesRead = future.get(); // block only when result needed\n\n// Async WRITE:\nByteBuffer writeBuffer = ByteBuffer.wrap(\"Hello Async!\".getBytes());\nFuture<Integer> writeFuture = channel.write(writeBuffer, 0);\nwriteFuture.get(); // wait for write to complete\n\nWhen to use NIO:\n• Thousands of concurrent connections (web servers, chat)\n• Large file transfers\n• Network proxies and gateways\n• High-throughput batch file processing"
        }
      ]
    },

    // ─── 8. Java Security ──────────────────────────────────────────
    {
      title: "Java Security",
      icon: "🛡️",
      concepts: [
        {
          name: "Cryptography – Hashing & Encryption",
          explanation: "Java provides javax.crypto and java.security for cryptographic operations.\n\nHASHING (one-way, cannot decrypt — used for passwords):\nimport java.security.*;\nimport java.util.HexFormat;\n\npublic static String sha256(String input) throws NoSuchAlgorithmException {\n    MessageDigest md = MessageDigest.getInstance(\"SHA-256\");\n    byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));\n    return HexFormat.of().formatHex(hash); // Java 17+\n}\nSystem.out.println(sha256(\"password123\")); // deterministic hex string\n\n// Password storage (use BCrypt in production, not SHA):\n// Use Spring Security's BCryptPasswordEncoder or PassLib\n\nSYMMETRIC ENCRYPTION — AES (same key for encrypt & decrypt):\nimport javax.crypto.*;\nimport javax.crypto.spec.*;\n\n// Key generation:\nKeyGenerator keyGen = KeyGenerator.getInstance(\"AES\");\nkeyGen.init(256);\nSecretKey key = keyGen.generateKey();\n\n// Encrypt:\nCipher cipher = Cipher.getInstance(\"AES/GCM/NoPadding\");\nbyte[] iv = new byte[12]; new SecureRandom().nextBytes(iv); // random IV\ncipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, iv));\nbyte[] ciphertext = cipher.doFinal(\"Sensitive data\".getBytes());\n\n// Decrypt:\ncipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, iv));\nbyte[] plaintext = cipher.doFinal(ciphertext);\nSystem.out.println(new String(plaintext)); // Sensitive data\n\nSecureRandom — cryptographically strong random:\nSecureRandom sr = new SecureRandom();\nbyte[] token = new byte[32];\nsr.nextBytes(token); // use for session tokens, OTPs"
        },
        {
          name: "Digital Signatures & Secure Communication",
          explanation: "ASYMMETRIC ENCRYPTION — RSA (public key encrypts, private key decrypts):\nimport java.security.*;\n\n// Generate key pair:\nKeyPairGenerator kpg = KeyPairGenerator.getInstance(\"RSA\");\nkpg.initialize(2048);\nKeyPair pair   = kpg.generateKeyPair();\nPublicKey  pub = pair.getPublic();\nPrivateKey prv = pair.getPrivate();\n\n// Encrypt with public key:\nCipher cipher = Cipher.getInstance(\"RSA/ECB/OAEPWithSHA-256AndMGF1Padding\");\ncipher.init(Cipher.ENCRYPT_MODE, pub);\nbyte[] encrypted = cipher.doFinal(\"Secret message\".getBytes());\n\n// Decrypt with private key:\ncipher.init(Cipher.DECRYPT_MODE, prv);\nbyte[] decrypted = cipher.doFinal(encrypted);\nSystem.out.println(new String(decrypted)); // Secret message\n\nDIGITAL SIGNATURE — verify identity and data integrity:\n// Sign (sender uses PRIVATE key):\nSignature signer = Signature.getInstance(\"SHA256withRSA\");\nsigner.initSign(prv);\nsigner.update(\"Bank transfer: ₹50000\".getBytes());\nbyte[] signature = signer.sign();\n\n// Verify (receiver uses PUBLIC key):\nSignature verifier = Signature.getInstance(\"SHA256withRSA\");\nverifier.initVerify(pub);\nverifier.update(\"Bank transfer: ₹50000\".getBytes());\nboolean valid = verifier.verify(signature);\nSystem.out.println(\"Signature valid: \" + valid); // true\n\nHTTPS (SSL/TLS) — use SSLContext:\nSSLContext ctx = SSLContext.getInstance(\"TLS\");\n// Use Java's HttpClient — handles TLS automatically:\nHttpClient client = HttpClient.newBuilder()\n    .sslContext(SSLContext.getDefault())\n    .build();\n// All HTTPS requests are automatically encrypted"
        }
      ]
    },

    // ─── 9. Reactive Programming ───────────────────────────────────
    {
      title: "Reactive Programming (Project Reactor)",
      icon: "⚛️",
      concepts: [
        {
          name: "Reactive Streams – Mono & Flux",
          explanation: "Reactive Programming handles asynchronous data streams with non-blocking back-pressure.\n\nProject Reactor (used by Spring WebFlux) provides:\n• Mono<T>   — 0 or 1 element (like Optional but async)\n• Flux<T>   — 0 to N elements (like Stream but async)\n\nimport reactor.core.publisher.*;\n\n// MONO — single value:\nMono<String> mono = Mono.just(\"Hello Reactive!\");\nmono.subscribe(System.out::println); // Hello Reactive!\n\nMono<String> async = Mono.fromSupplier(() -> fetchUserFromDB(userId));\nasync\n    .map(user -> user.toUpperCase())\n    .doOnSuccess(u -> log.info(\"Got: \" + u))\n    .subscribe(System.out::println);\n\n// FLUX — multiple values:\nFlux<Integer> flux = Flux.range(1, 10);\nflux\n    .filter(n -> n % 2 == 0)      // keep even\n    .map(n -> n * n)               // square\n    .take(3)                       // take first 3\n    .subscribe(System.out::println); // 4 16 36\n\n// Flux from various sources:\nFlux<String> names = Flux.just(\"Ravi\", \"Priya\", \"Kiran\");\nFlux<Integer> nums = Flux.fromIterable(Arrays.asList(1,2,3));\nFlux<Long>    tick = Flux.interval(Duration.ofSeconds(1)); // infinite\n\n// Error handling:\nMono<String> safe = Mono.just(\"data\")\n    .map(s -> { if (true) throw new RuntimeException(); return s; })\n    .onErrorReturn(\"default value\")\n    .onErrorResume(e -> Mono.just(\"fallback\"));"
        },
        {
          name: "Operators, Back-Pressure & Spring WebFlux",
          explanation: "COMMON OPERATORS:\n// Merge streams:\nFlux<String> merged = Flux.merge(flux1, flux2); // interleaved\nFlux<String> concat = Flux.concat(flux1, flux2); // sequential\n\n// FlatMap — map to Flux and flatten (async):\nFlux<User> users = Flux.just(1, 2, 3)\n    .flatMap(id -> fetchUserAsync(id));  // concurrent calls\n\n// Zip two streams:\nFlux.zip(nameFlux, scoreFlux)\n    .map(tuple -> tuple.getT1() + \": \" + tuple.getT2())\n    .subscribe(System.out::println);\n\n// Buffer — collect N items at a time:\nFlux.range(1,10).buffer(3)\n    .subscribe(batch -> System.out.println(\"Batch: \" + batch));\n// [1,2,3]  [4,5,6]  [7,8,9]  [10]\n\nBACK-PRESSURE — subscriber controls the rate:\nFlux.range(1, 1000)\n    .onBackpressureBuffer(100)   // buffer up to 100\n    .subscribe(new BaseSubscriber<Integer>() {\n        protected void hookOnSubscribe(Subscription sub) {\n            request(10); // request only 10 at a time\n        }\n        protected void hookOnNext(Integer value) {\n            process(value);\n            request(1); // ask for 1 more\n        }\n    });\n\nSPRING WEBFLUX example:\n@RestController\n@RequestMapping(\"/api\")\npublic class UserController {\n    @Autowired UserRepository repo; // Reactive R2DBC repo\n\n    @GetMapping(\"/users\")\n    public Flux<User> getAll() {\n        return repo.findAll();  // returns Flux — non-blocking!\n    }\n\n    @GetMapping(\"/users/{id}\")\n    public Mono<User> getOne(@PathVariable Long id) {\n        return repo.findById(id)\n            .switchIfEmpty(Mono.error(new NotFoundException()));\n    }\n}"
        }
      ]
    },

    // ─── 10. Advanced Collections & Performance ───────────────────
    {
      title: "Advanced Collections & Performance Optimization",
      icon: "📊",
      concepts: [
        {
          name: "ConcurrentHashMap, WeakHashMap & IdentityHashMap",
          explanation: "ConcurrentHashMap — thread-safe HashMap without full locking:\nimport java.util.concurrent.*;\n\nConcurrentHashMap<String, Integer> wordCount = new ConcurrentHashMap<>();\n\n// Thread-safe operations:\nwordCount.put(\"Java\", 1);\nwordCount.computeIfAbsent(\"Python\", k -> 0);       // init if missing\nwordCount.merge(\"Java\", 1, Integer::sum);            // atomic increment!\nwordCount.compute(\"Java\", (k, v) -> v == null ? 1 : v + 1);\n\n// Read while writing is safe — no ConcurrentModificationException:\nwordCount.forEach((word, count) ->\n    System.out.println(word + \" = \" + count));\n\n// Java 8+ bulk operations:\nwordCount.forEachValue(1, System.out::println);\nlong total = wordCount.reduceValues(1, Long::sum);\n\nWeakHashMap — entries removed when key has no other references:\nMap<Object, String> weak = new WeakHashMap<>();\nObject key = new Object();\nweak.put(key, \"Data\");\nSystem.out.println(weak.size()); // 1\nkey = null;            // key has no other strong ref\nSystem.gc();           // suggest GC\nSystem.out.println(weak.size()); // 0 — entry removed!\n// Use cases: caches, listeners, metadata attached to objects\n\nIdentityHashMap — uses == instead of .equals() for key comparison:\nMap<String, String> identity = new IdentityHashMap<>();\nString a = new String(\"hello\");\nString b = new String(\"hello\");\nidentity.put(a, \"first\");\nidentity.put(b, \"second\");\nSystem.out.println(identity.size()); // 2! (a != b as objects)\n// Regular HashMap would have size 1 (a.equals(b))\n// Use: object graph traversal, serialization frameworks"
        },
        {
          name: "Performance Optimization & Benchmarking",
          explanation: "COLLECTION CHOICE for performance:\n\n| Operation         | ArrayList  | LinkedList | HashMap    |\n|-------------------|------------|------------|------------|\n| get(index)        | O(1) ✔✔   | O(n) ✗     | N/A        |\n| add (end)         | O(1)       | O(1)       | N/A        |\n| add (middle)      | O(n) ✗     | O(1) ✔✔   | N/A        |\n| contains(value)   | O(n)       | O(n)       | O(1) ✔✔   |\n| remove(value)     | O(n)       | O(n)       | O(1) ✔✔   |\n\nINITIAL CAPACITY — avoid rehashing:\n// ArrayList:\nList<String> list = new ArrayList<>(10_000); // pre-allocate\n\n// HashMap — load factor 0.75 default (resize at 75% full):\nMap<String, Integer> map = new HashMap<>(10_000, 0.75f);\n\nSTRING CONCATENATION — use StringBuilder in loops:\n// BAD — creates new String object each iteration O(n²):\nString result = \"\";\nfor (int i = 0; i < 10_000; i++) result += i;\n\n// GOOD — O(n):\nStringBuilder sb = new StringBuilder(50_000);\nfor (int i = 0; i < 10_000; i++) sb.append(i);\nString result2 = sb.toString();\n\nJMH BENCHMARKING (Java Microbenchmark Harness):\n// Add to pom.xml: org.openjdk.jmh:jmh-core:1.37\nimport org.openjdk.jmh.annotations.*;\n\n@State(Scope.Thread)\n@BenchmarkMode(Mode.AverageTime)\n@OutputTimeUnit(TimeUnit.MICROSECONDS)\npublic class CollectionBenchmark {\n    private List<Integer> list = new ArrayList<>();\n\n    @Setup\n    public void setup() {\n        for (int i = 0; i < 10_000; i++) list.add(i);\n    }\n\n    @Benchmark\n    public int iterateForEach() {\n        int sum = 0;\n        for (int n : list) sum += n;\n        return sum;\n    }\n\n    @Benchmark\n    public int iterateStream() {\n        return list.stream().mapToInt(Integer::intValue).sum();\n    }\n}\n// Run: java -jar target/benchmarks.jar\n\nPROFILING TOOLS:\n• async-profiler — low-overhead CPU/memory profiler\n• Java Flight Recorder: -XX:+FlightRecorder\n• VisualVM, JMC, YourKit, JProfiler"
        }
      ]
    }

  ]  // end sections
};

// ══════════════════════════════════════════════════════════════════
// Seed function
// ══════════════════════════════════════════════════════════════════
async function seedJavaAdvancedPhase() {
  const TOPIC_ID = 415; // Advanced Java Architecture

  console.log('══════════════════════════════════════════════');
  console.log(' Seeding: Advanced Java Architecture Phase    ');
  console.log(' Topic ID: ' + TOPIC_ID);
  console.log('══════════════════════════════════════════════');

  try {
    const jsonContent = JSON.stringify(javaAdvancedContent);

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

    const totalConcepts = javaAdvancedContent.sections.reduce(
      (acc, s) => acc + s.concepts.length, 0
    );
    console.log('\nSummary:');
    javaAdvancedContent.sections.forEach((s, i) => {
      console.log(`  ${i + 1}. ${s.icon} ${s.title} — ${s.concepts.length} concepts`);
    });
    console.log(`\n📊 Total: ${javaAdvancedContent.sections.length} sections, ${totalConcepts} concepts`);

  } catch (err) {
    console.error('❌ Error:', err.message);
    console.error(err.stack);
  } finally {
    await pool.end();
  }
}

seedJavaAdvancedPhase();
