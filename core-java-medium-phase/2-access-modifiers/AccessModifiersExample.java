/**
 * ============================================================
 * TOPIC 2: ACCESS MODIFIERS & ENCAPSULATION
 * ============================================================
 *
 * Access Modifiers control visibility of classes, fields, and methods.
 *
 * MODIFIER     | Same Class | Same Package | Subclass | Other Package
 * -------------|------------|--------------|----------|---------------
 * public       |    YES     |     YES      |   YES    |     YES
 * protected    |    YES     |     YES      |   YES    |      NO
 * default      |    YES     |     YES      |    NO    |      NO
 * private      |    YES     |      NO      |    NO    |      NO
 *
 * Encapsulation = Wrapping data (fields) + methods in a single unit (class)
 *                 + restricting direct access to fields using private
 */

// ─────────────────────────────────────────────
// 1. ENCAPSULATION EXAMPLE — BankAccount
// ─────────────────────────────────────────────
class BankAccountDemo {

    // private → only accessible within this class (Data Hiding)
    private String accountNumber;
    private String holderName;
    private double balance;

    // public Constructor — accessible from anywhere
    public BankAccountDemo(String accountNumber, String holderName, double balance) {
        this.accountNumber = accountNumber;
        this.holderName    = holderName;
        setBalance(balance); // use setter for validation
    }

    // ── Getters (read-only access to private fields) ──
    public String getAccountNumber() { return accountNumber; }
    public String getHolderName()    { return holderName; }
    public double getBalance()       { return balance; }

    // ── Setters (controlled write access with validation) ──
    public void setHolderName(String holderName) {
        if (holderName != null && !holderName.isBlank()) {
            this.holderName = holderName;
        } else {
            System.out.println("  ✗ Invalid holder name");
        }
    }

    private void setBalance(double balance) {           // private setter
        if (balance >= 0) {
            this.balance = balance;
        } else {
            System.out.println("  ✗ Balance cannot be negative. Setting to 0.");
            this.balance = 0;
        }
    }

    // Business logic methods
    public void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
            System.out.println("  ✔ Deposited ₹" + amount + " | New Balance: ₹" + balance);
        } else {
            System.out.println("  ✗ Invalid deposit amount");
        }
    }

    public boolean withdraw(double amount) {
        if (amount > 0 && amount <= balance) {
            balance -= amount;
            System.out.println("  ✔ Withdrew ₹" + amount + " | New Balance: ₹" + balance);
            return true;
        }
        System.out.println("  ✗ Insufficient funds or invalid amount");
        return false;
    }

    @Override
    public String toString() {
        return "Account[" + accountNumber + "] Holder: " + holderName + " | Balance: ₹" + balance;
    }
}

// ─────────────────────────────────────────────
// 2. ACCESS MODIFIERS IN INHERITANCE
// ─────────────────────────────────────────────
class Vehicle {
    public    String brand   = "Toyota";          // public  – visible everywhere
    protected int    year    = 2024;              // protected – visible in subclasses
    String           type    = "Sedan";           // default – visible in same package
    private   double price   = 1500000.0;         // private – visible only here

    public double getPrice() { return price; }    // expose private via public getter

    public void display() {
        System.out.println("  Brand: "   + brand);
        System.out.println("  Year: "    + year);
        System.out.println("  Type: "    + type);
        System.out.println("  Price: ₹"  + price);
    }
}

class Car extends Vehicle {
    private String model;

    public Car(String model) {
        this.model = model;
    }

    public void showCarInfo() {
        System.out.println("  Brand (public):      " + brand);      // ✔ accessible
        System.out.println("  Year  (protected):   " + year);       // ✔ accessible
        System.out.println("  Type  (default):     " + type);       // ✔ accessible (same package)
        // price (private) — NOT accessible in subclass, use getter:
        System.out.println("  Price (via getter):  ₹" + getPrice());
        System.out.println("  Model: " + model);
    }
}

// ─────────────────────────────────────────────
// 3. DATA HIDING — Student with validated fields
// ─────────────────────────────────────────────
class Student {
    private String name;
    private int    age;
    private double gpa;

    public Student(String name, int age, double gpa) {
        setName(name);
        setAge(age);
        setGpa(gpa);
    }

    public String getName() { return name; }
    public int    getAge()  { return age;  }
    public double getGpa()  { return gpa;  }

    public void setName(String name) {
        if (name != null && name.length() >= 2) this.name = name;
        else System.out.println("  ✗ Name too short");
    }

    public void setAge(int age) {
        if (age >= 5 && age <= 100) this.age = age;
        else System.out.println("  ✗ Invalid age: " + age);
    }

    public void setGpa(double gpa) {
        if (gpa >= 0.0 && gpa <= 10.0) this.gpa = gpa;
        else System.out.println("  ✗ GPA must be between 0-10");
    }

    public String getGrade() {
        if (gpa >= 9.0) return "A+";
        if (gpa >= 8.0) return "A";
        if (gpa >= 7.0) return "B";
        if (gpa >= 6.0) return "C";
        return "F";
    }

    @Override
    public String toString() {
        return "Student{name='" + name + "', age=" + age + ", gpa=" + gpa + ", grade=" + getGrade() + "}";
    }
}

// ─────────────────────────────────────────────
// MAIN — Demonstrate all concepts
// ─────────────────────────────────────────────
public class AccessModifiersExample {

    public static void main(String[] args) {

        // ── 1. Encapsulation & Getters/Setters ──────────────────
        System.out.println("╔══════════════════════════════════════╗");
        System.out.println("║  1. ENCAPSULATION - BankAccount      ║");
        System.out.println("╚══════════════════════════════════════╝");

        BankAccountDemo account = new BankAccountDemo("ACC001", "Ravi Kumar", 50000);
        System.out.println("  " + account);
        account.deposit(15000);
        account.withdraw(8000);
        account.withdraw(100000);  // insufficient funds
        account.setHolderName("Ravi Kumar Sharma");
        System.out.println("  Updated: " + account);

        // ── 2. Access Modifiers in Inheritance ─────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  2. ACCESS MODIFIERS IN INHERITANCE  ║");
        System.out.println("╚══════════════════════════════════════╝");

        Vehicle v = new Vehicle();
        System.out.println("  Accessing Vehicle fields directly:");
        v.display();

        Car car = new Car("Fortuner");
        System.out.println("\n  Accessing from Car (subclass):");
        car.showCarInfo();

        // ── 3. Data Hiding with Validation ──────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  3. DATA HIDING — Student            ║");
        System.out.println("╚══════════════════════════════════════╝");

        Student s1 = new Student("Priya", 20, 8.7);
        System.out.println("  " + s1);

        Student s2 = new Student("X", -5, 11.0); // all invalid
        System.out.println("  Name: " + s2.getName());

        s1.setGpa(9.2);
        System.out.println("  After GPA update: " + s1);

        // ── 4. Summary ─────────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  SUMMARY                             ║");
        System.out.println("╚══════════════════════════════════════╝");
        System.out.println("  public    → No restriction");
        System.out.println("  protected → Package + Subclasses");
        System.out.println("  default   → Same package only");
        System.out.println("  private   → Same class only");
        System.out.println("  Encapsulation = private fields + public getters/setters");
    }
}
