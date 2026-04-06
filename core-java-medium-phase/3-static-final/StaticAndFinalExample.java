/**
 * ============================================================
 * TOPIC 3: STATIC & FINAL KEYWORDS
 * ============================================================
 *
 * STATIC keyword:
 *   - static variable  → shared across ALL instances (class-level memory)
 *   - static method    → belongs to class, not instance; called via ClassName.method()
 *   - static block     → runs once when class is loaded (before main/constructor)
 *
 * FINAL keyword:
 *   - final variable   → value cannot change (constant)
 *   - final method     → cannot be overridden by subclasses
 *   - final class      → cannot be subclassed (extended)
 */

// ─────────────────────────────────────────────
// 1. STATIC VARIABLE & STATIC METHOD
// ─────────────────────────────────────────────
class Counter {

    // Static variable — ONE copy shared across all objects
    private static int count = 0;

    // Instance variable — EACH object has its own copy
    private String name;
    private int    id;

    // Static block — executes ONCE when class loads
    static {
        System.out.println("  [Static Block] Counter class loaded. count = " + count);
    }

    public Counter(String name) {
        count++;                   // increment shared counter
        this.id   = count;
        this.name = name;
        System.out.println("  Created: " + this);
    }

    // Static method — can access only static members
    public static int getCount() {
        return count;
    }

    // Static utility method (no object needed)
    public static void showTotalCreated() {
        System.out.println("  Total Counter objects created: " + count);
    }

    // Instance method
    public void display() {
        System.out.println("  Counter[" + id + "] Name=" + name + " | Total=" + count);
    }

    @Override
    public String toString() {
        return "Counter{id=" + id + ", name='" + name + "'}";
    }
}

// ─────────────────────────────────────────────
// 2. STATIC VARIABLE IN BANKING (Auto-ID)
// ─────────────────────────────────────────────
class BankAccount {

    private static int nextAccountId = 1000;     // shared ID counter
    private static double totalDeposits = 0;     // track all deposits bank-wide

    private final int    accountId;              // final — set once, never changes
    private       String holderName;
    private       double balance;

    // Static block
    static {
        System.out.println("  [Static Block] BankAccount system initialized.");
    }

    public BankAccount(String holderName, double initialDeposit) {
        this.accountId   = nextAccountId++;       // auto-increment
        this.holderName  = holderName;
        this.balance     = initialDeposit;
        totalDeposits   += initialDeposit;
    }

    public void deposit(double amount) {
        balance       += amount;
        totalDeposits += amount;
    }

    // Static method — bank-wide summary
    public static double getTotalDeposits() { return totalDeposits; }
    public static int    getNextAccountId() { return nextAccountId; }

    @Override
    public String toString() {
        return "Account[" + accountId + "] " + holderName + " ₹" + balance;
    }
}

// ─────────────────────────────────────────────
// 3. FINAL VARIABLE — constants
// ─────────────────────────────────────────────
class MathConstants {

    // Convention: UPPER_SNAKE_CASE for constants
    public static final double PI         = 3.14159265358979;
    public static final double E          = 2.71828182845904;
    public static final int    MAX_RETRY  = 3;
    public static final String APP_NAME   = "JavaLearner";

    public static double circleArea(double radius) {
        return PI * radius * radius;              // PI cannot be changed
    }

    public static double circleCircumference(double radius) {
        return 2 * PI * radius;
    }
}

// ─────────────────────────────────────────────
// 4. FINAL METHOD — cannot be overridden
// ─────────────────────────────────────────────
class BaseProcessor {

    // final method — subclasses CANNOT override this
    public final void process() {
        System.out.println("  [BaseProcessor] Validating → Processing → Saving");
        validate();
        execute();
        save();
    }

    protected void validate() { System.out.println("  BaseProcessor: default validate"); }
    protected void execute()  { System.out.println("  BaseProcessor: default execute"); }
    protected void save()     { System.out.println("  BaseProcessor: default save"); }
}

class PaymentProcessor extends BaseProcessor {

    // ✔ Can override non-final methods
    @Override
    protected void validate() { System.out.println("  PaymentProcessor: validate card & amount"); }

    @Override
    protected void execute()  { System.out.println("  PaymentProcessor: deduct amount, notify bank"); }

    @Override
    protected void save()     { System.out.println("  PaymentProcessor: save transaction record"); }

    // ✗ Cannot override process() — it is final
    // @Override public void process() { } // Compiler error!
}

// ─────────────────────────────────────────────
// 5. FINAL CLASS — cannot be extended
// ─────────────────────────────────────────────
final class ImmutableConfig {

    private final String  host;
    private final int     port;
    private final boolean ssl;

    public ImmutableConfig(String host, int port, boolean ssl) {
        this.host = host;
        this.port = port;
        this.ssl  = ssl;
    }

    public String  getHost() { return host; }
    public int     getPort() { return port; }
    public boolean isSsl()   { return ssl; }

    @Override
    public String toString() {
        return "Config{host='" + host + "', port=" + port + ", ssl=" + ssl + "}";
    }
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
public class StaticAndFinalExample {

    public static void main(String[] args) {

        // ── 1. Static Variable & Method ──────────────────────────
        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║  1. STATIC VARIABLE & METHOD             ║");
        System.out.println("╚══════════════════════════════════════════╝");

        System.out.println("\n  Before creating objects: count = " + Counter.getCount());
        Counter c1 = new Counter("Alpha");
        Counter c2 = new Counter("Beta");
        Counter c3 = new Counter("Gamma");

        c1.display();
        c2.display();
        c3.display();
        Counter.showTotalCreated();

        // ── 2. Static in Banking ──────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  2. STATIC IN BANKING (Auto-ID)          ║");
        System.out.println("╚══════════════════════════════════════════╝");

        BankAccount acc1 = new BankAccount("Ravi",  50000);
        BankAccount acc2 = new BankAccount("Asha",  80000);
        BankAccount acc3 = new BankAccount("Kiran", 30000);

        acc1.deposit(20000);
        System.out.println("  " + acc1);
        System.out.println("  " + acc2);
        System.out.println("  " + acc3);
        System.out.println("  Bank Total Deposits: ₹" + BankAccount.getTotalDeposits());

        // ── 3. Final Variables (Constants) ───────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  3. FINAL VARIABLES (CONSTANTS)          ║");
        System.out.println("╚══════════════════════════════════════════╝");

        System.out.println("  PI          = " + MathConstants.PI);
        System.out.println("  E           = " + MathConstants.E);
        System.out.println("  MAX_RETRY   = " + MathConstants.MAX_RETRY);
        System.out.println("  APP_NAME    = " + MathConstants.APP_NAME);
        System.out.println("  Circle area (r=5): " + String.format("%.4f", MathConstants.circleArea(5)));
        System.out.println("  Circle circ (r=5): " + String.format("%.4f", MathConstants.circleCircumference(5)));

        // final local variable
        final int MAX_SPEED = 120;
        System.out.println("  Max speed: " + MAX_SPEED + " km/h");
        // MAX_SPEED = 200; // Compiler error — cannot reassign final

        // ── 4. Final Method ───────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  4. FINAL METHOD                         ║");
        System.out.println("╚══════════════════════════════════════════╝");

        PaymentProcessor processor = new PaymentProcessor();
        processor.process();   // calls final template method

        // ── 5. Final Class ───────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  5. FINAL CLASS (Immutable Config)       ║");
        System.out.println("╚══════════════════════════════════════════╝");

        ImmutableConfig config = new ImmutableConfig("localhost", 5432, true);
        System.out.println("  " + config);
        System.out.println("  Host: " + config.getHost() + " | Port: " + config.getPort() + " | SSL: " + config.isSsl());

        // ── Summary ───────────────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  SUMMARY                                 ║");
        System.out.println("╚══════════════════════════════════════════╝");
        System.out.println("  static variable  → shared across all objects");
        System.out.println("  static method    → called without object (ClassName.method())");
        System.out.println("  static block     → runs once at class loading");
        System.out.println("  final variable   → constant, cannot reassign");
        System.out.println("  final method     → cannot be overridden");
        System.out.println("  final class      → cannot be extended");
    }
}
