/**
 * ============================================================
 * TOPIC 4: EXCEPTION HANDLING (ADVANCED)
 * ============================================================
 *
 * Exception Hierarchy:
 *   Throwable
 *   ├── Error           (JVM-level: OutOfMemoryError - don't catch)
 *   └── Exception
 *       ├── Checked     (compile-time: IOException, SQLException)
 *       └── RuntimeException (Unchecked: NullPointerException, ArrayIndexOutOfBoundsException)
 *
 * Keywords:
 *   try     → monitored block
 *   catch   → handles specific exception
 *   finally → always executes (cleanup)
 *   throw   → manually throw an exception
 *   throws  → declare exceptions a method might throw
 */

import java.io.*;

// ─────────────────────────────────────────────
// 1. CUSTOM EXCEPTIONS
// ─────────────────────────────────────────────

// Custom Checked Exception
class InsufficientFundsException extends Exception {
    private double amount;
    private double balance;

    public InsufficientFundsException(double amount, double balance) {
        super("Insufficient funds! Requested: ₹" + amount + " | Available: ₹" + balance);
        this.amount  = amount;
        this.balance = balance;
    }

    public double getAmount()  { return amount; }
    public double getBalance() { return balance; }
}

// Custom Unchecked Exception
class InvalidAgeException extends RuntimeException {
    public InvalidAgeException(int age) {
        super("Invalid age: " + age + ". Age must be between 0-120.");
    }
}

// Custom Unchecked Exception
class DatabaseConnectionException extends RuntimeException {
    public DatabaseConnectionException(String message) {
        super("DB Connection Failed: " + message);
    }

    public DatabaseConnectionException(String message, Throwable cause) {
        super("DB Connection Failed: " + message, cause);
    }
}

// ─────────────────────────────────────────────
// 2. BANKING — throw / throws / Custom Exception
// ─────────────────────────────────────────────
class BankService {

    private double balance;

    public BankService(double balance) {
        this.balance = balance;
    }

    // throws declares the checked exception — caller MUST handle it
    public void withdraw(double amount) throws InsufficientFundsException {
        if (amount <= 0) {
            throw new IllegalArgumentException("Withdrawal amount must be positive");
        }
        if (amount > balance) {
            throw new InsufficientFundsException(amount, balance); // throw custom exception
        }
        balance -= amount;
        System.out.println("  ✔ Withdrew ₹" + amount + " | Remaining: ₹" + balance);
    }

    public double getBalance() { return balance; }
}

// ─────────────────────────────────────────────
// 3. FILE READING — Checked Exception (IOException)
// ─────────────────────────────────────────────
class FileService {

    // Throws checked exception — caller must handle
    public String readFile(String path) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new FileReader(path))) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
        }
        return sb.toString();
    }

    public void readFileSafely(String path) {
        try {
            String content = readFile(path);
            System.out.println("  File content:\n" + content);
        } catch (FileNotFoundException e) {
            System.out.println("  ✗ File not found: " + path);
        } catch (IOException e) {
            System.out.println("  ✗ IO error reading file: " + e.getMessage());
        } finally {
            System.out.println("  [finally] File operation attempted for: " + path);
        }
    }
}

// ─────────────────────────────────────────────
// 4. NESTED TRY-CATCH
// ─────────────────────────────────────────────
class DatabaseService {

    public void connectAndQuery(String host, String query) {
        System.out.println("  Attempting DB operation...");

        try {
            // Outer try — connection attempt
            System.out.println("  Connecting to: " + host);
            if (host == null || host.isEmpty()) {
                throw new DatabaseConnectionException("Host cannot be empty");
            }

            try {
                // Inner try — query execution
                if (query == null) {
                    throw new NullPointerException("Query cannot be null");
                }
                if (query.isEmpty()) {
                    throw new IllegalArgumentException("Query cannot be empty");
                }
                System.out.println("  ✔ Executing query: " + query);

            } catch (NullPointerException e) {
                System.out.println("  ✗ [Inner Catch] Null query: " + e.getMessage());
            } catch (IllegalArgumentException e) {
                System.out.println("  ✗ [Inner Catch] Bad query: " + e.getMessage());
            }

        } catch (DatabaseConnectionException e) {
            System.out.println("  ✗ [Outer Catch] " + e.getMessage());
        } finally {
            System.out.println("  [finally] DB connection closed (cleanup)");
        }
    }
}

// ─────────────────────────────────────────────
// 5. MULTIPLE CATCH BLOCKS
// ─────────────────────────────────────────────
class DataParser {

    public static void parse(String[] data, int index) {
        try {
            String raw    = data[index];           // may throw ArrayIndexOutOfBoundsException
            int    number = Integer.parseInt(raw);  // may throw NumberFormatException
            int    result = 100 / number;           // may throw ArithmeticException
            System.out.println("  Result: 100 / " + number + " = " + result);

        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("  ✗ Index " + index + " is out of bounds. Array size: " + data.length);
        } catch (NumberFormatException e) {
            System.out.println("  ✗ Cannot parse '" + (index < data.length ? data[index] : "?") + "' as integer");
        } catch (ArithmeticException e) {
            System.out.println("  ✗ Arithmetic error: " + e.getMessage());
        } catch (Exception e) {  // catch-all (least specific — always last)
            System.out.println("  ✗ Unexpected error: " + e.getMessage());
        }
    }
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
public class ExceptionHandlingExample {

    public static void main(String[] args) {

        // ── 1. Checked vs Unchecked ──────────────────────────────
        System.out.println("╔══════════════════════════════════════════════╗");
        System.out.println("║  1. CHECKED vs UNCHECKED EXCEPTIONS          ║");
        System.out.println("╚══════════════════════════════════════════════╝");
        System.out.println("  Checked   → Must be declared/handled (IOException, SQLException)");
        System.out.println("  Unchecked → Runtime exceptions (NullPointerException, ArithmeticException)");

        // ── 2. Custom Checked Exception ──────────────────────────
        System.out.println("\n╔══════════════════════════════════════════════╗");
        System.out.println("║  2. CUSTOM EXCEPTION — Bank Withdrawal       ║");
        System.out.println("╚══════════════════════════════════════════════╝");

        BankService bank = new BankService(5000);

        try {
            bank.withdraw(2000);  // success
            bank.withdraw(8000);  // InsufficientFundsException
        } catch (InsufficientFundsException e) {
            System.out.println("  ✗ " + e.getMessage());
            System.out.println("    Shortage: ₹" + (e.getAmount() - e.getBalance()));
        }

        try {
            bank.withdraw(-100); // IllegalArgumentException (unchecked)
        } catch (IllegalArgumentException e) {
            System.out.println("  ✗ " + e.getMessage());
        } catch (InsufficientFundsException e) {
            System.out.println("  ✗ " + e.getMessage());
        }

        // ── 3. File Reading (Checked IOException) ────────────────
        System.out.println("\n╔══════════════════════════════════════════════╗");
        System.out.println("║  3. FILE READING — IOException               ║");
        System.out.println("╚══════════════════════════════════════════════╝");

        FileService fs = new FileService();
        fs.readFileSafely("nonexistent_file.txt");

        // ── 4. Multiple Catch Blocks ─────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════════╗");
        System.out.println("║  4. MULTIPLE CATCH BLOCKS                    ║");
        System.out.println("╚══════════════════════════════════════════════╝");

        String[] data = {"10", "abc", "0", "25"};
        System.out.println("  Test 1 - valid:");       DataParser.parse(data, 0);
        System.out.println("  Test 2 - invalid str:"); DataParser.parse(data, 1);
        System.out.println("  Test 3 - div by zero:"); DataParser.parse(data, 2);
        System.out.println("  Test 4 - out of bounds:");DataParser.parse(data, 10);

        // ── 5. Nested Try-Catch ──────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════════╗");
        System.out.println("║  5. NESTED TRY-CATCH — Database              ║");
        System.out.println("╚══════════════════════════════════════════════╝");

        DatabaseService db = new DatabaseService();
        db.connectAndQuery("localhost:5432", "SELECT * FROM users");
        System.out.println();
        db.connectAndQuery("", "SELECT * FROM orders");
        System.out.println();
        db.connectAndQuery("localhost:5432", null);

        // ── 6. finally block ─────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════════╗");
        System.out.println("║  6. finally BLOCK ALWAYS RUNS                ║");
        System.out.println("╚══════════════════════════════════════════════╝");

        for (int i : new int[]{1, 0}) {
            try {
                System.out.println("  Dividing 10 by " + i + " = " + (10 / i));
            } catch (ArithmeticException e) {
                System.out.println("  ✗ Exception: " + e.getMessage());
            } finally {
                System.out.println("  [finally] Always runs regardless of exception\n");
            }
        }

        // ── 7. Custom Unchecked Exception ────────────────────────
        System.out.println("╔══════════════════════════════════════════════╗");
        System.out.println("║  7. CUSTOM UNCHECKED EXCEPTION — Age         ║");
        System.out.println("╚══════════════════════════════════════════════╝");

        int[] ages = {25, -5, 200};
        for (int age : ages) {
            try {
                if (age < 0 || age > 120) throw new InvalidAgeException(age);
                System.out.println("  ✔ Valid age: " + age);
            } catch (InvalidAgeException e) {
                System.out.println("  ✗ " + e.getMessage());
            }
        }

        System.out.println("\n╔══════════════════════════════════════════════╗");
        System.out.println("║  KEY SUMMARY                                 ║");
        System.out.println("╚══════════════════════════════════════════════╝");
        System.out.println("  try      → protect code that may throw");
        System.out.println("  catch    → handle specific exception type");
        System.out.println("  finally  → cleanup (always runs)");
        System.out.println("  throw    → throw exception manually");
        System.out.println("  throws   → declare exception in method signature");
        System.out.println("  Custom   → extend Exception (checked) or RuntimeException (unchecked)");
    }
}
