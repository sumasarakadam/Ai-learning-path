/**
 * ============================================================
 * TOPIC 9: LAMBDA EXPRESSIONS (Java 8)
 * ============================================================
 *
 * Lambda = anonymous function (no name, no class, concise syntax)
 *
 * Syntax: (parameters) -> expression
 *         (parameters) -> { statements; }
 *
 * Rules:
 *   - Lambdas can ONLY be used with Functional Interfaces
 *   - Functional Interface = interface with exactly ONE abstract method
 *   - @FunctionalInterface annotation enforces this (optional but recommended)
 *
 * Built-in Functional Interfaces (java.util.function):
 *   Predicate<T>      → test(T t) : boolean
 *   Function<T,R>     → apply(T t) : R
 *   Consumer<T>       → accept(T t) : void
 *   Supplier<T>       → get() : T
 *   BiFunction<T,U,R> → apply(T t, U u) : R
 *   UnaryOperator<T>  → apply(T t) : T
 *   BinaryOperator<T> → apply(T t1, T t2) : T
 *
 * Method References (shorthand for simple lambdas):
 *   ClassName::staticMethod     → str -> Integer.parseInt(str)
 *   object::instanceMethod      → System.out::println
 *   ClassName::instanceMethod   → String::toUpperCase
 *   ClassName::new              → ArrayList::new
 */

import java.util.*;
import java.util.function.*;

// ─────────────────────────────────────────────
// Custom Functional Interfaces
// ─────────────────────────────────────────────

@FunctionalInterface
interface MathOperation {
    double operate(double a, double b);  // single abstract method
}

@FunctionalInterface
interface StringTransformer {
    String transform(String input);
}

@FunctionalInterface
interface Validator<T> {
    boolean isValid(T value);
    
    // Default method is allowed
    default Validator<T> and(Validator<T> other) {
        return value -> this.isValid(value) && other.isValid(value);
    }
    
    default Validator<T> or(Validator<T> other) {
        return value -> this.isValid(value) || other.isValid(value);
    }
}

// ─────────────────────────────────────────────
// Employee class for examples
// ─────────────────────────────────────────────
class Employee {
    String name;
    String department;
    double salary;
    int    age;

    public Employee(String name, String department, double salary, int age) {
        this.name       = name;
        this.department = department;
        this.salary     = salary;
        this.age        = age;
    }

    @Override
    public String toString() {
        return String.format("%-12s | %-10s | ₹%6.0f | age %d", name, department, salary, age);
    }
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
public class LambdaExpressionsExample {

    public static void main(String[] args) {

        // ── 1. Basic Lambda Syntax ───────────────────────────────
        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║  1. BASIC LAMBDA SYNTAX                  ║");
        System.out.println("╚══════════════════════════════════════════╝");

        // Before Java 8 — Anonymous class
        MathOperation addAnon = new MathOperation() {
            @Override
            public double operate(double a, double b) { return a + b; }
        };

        // Java 8 Lambda — same thing, much cleaner
        MathOperation add      = (a, b) -> a + b;
        MathOperation subtract = (a, b) -> a - b;
        MathOperation multiply = (a, b) -> a * b;
        MathOperation divide   = (a, b) -> b != 0 ? a / b : 0;
        MathOperation power    = (a, b) -> Math.pow(a, b);

        System.out.println("  10 + 3 = " + add.operate(10, 3));
        System.out.println("  10 - 3 = " + subtract.operate(10, 3));
        System.out.println("  10 * 3 = " + multiply.operate(10, 3));
        System.out.println("  10 / 3 = " + String.format("%.2f", divide.operate(10, 3)));
        System.out.println("  2 ^ 8  = " + (int)power.operate(2, 8));

        // Lambda with block body
        MathOperation complexOp = (a, b) -> {
            double result = a * a + b * b;
            result = Math.sqrt(result);
            return result;
        };
        System.out.println("  √(3² + 4²) = " + complexOp.operate(3, 4));

        // ── 2. Built-in Functional Interfaces ──────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  2. BUILT-IN FUNCTIONAL INTERFACES       ║");
        System.out.println("╚══════════════════════════════════════════╝");

        // Predicate<T> — returns boolean
        Predicate<Integer> isEven        = n -> n % 2 == 0;
        Predicate<String>  isLong        = s -> s.length() > 5;
        Predicate<Integer> isPositive    = n -> n > 0;
        Predicate<Integer> isSmallEven   = isEven.and(n -> n < 10);

        System.out.println("\n  ▶ Predicate<T> — test():");
        System.out.println("    isEven(4): "        + isEven.test(4));
        System.out.println("    isEven(7): "        + isEven.test(7));
        System.out.println("    isLong(\"Hello\"):"  + isLong.test("Hello"));
        System.out.println("    isLong(\"Hi\"): "    + isLong.test("Hi"));
        System.out.println("    smallEven(4): "     + isSmallEven.test(4));
        System.out.println("    smallEven(12): "    + isSmallEven.test(12));

        // Function<T,R> — transforms T → R
        Function<String, Integer>  lengthOf    = s -> s.length();
        Function<Integer, String>  intToStr    = n -> "Number: " + n;
        Function<String, String>   toUppercase = String::toUpperCase;
        Function<String, Integer>  parseInt    = Integer::parseInt;

        // Function composition
        Function<String, String> lengthAsString = lengthOf.andThen(intToStr);

        System.out.println("\n  ▶ Function<T,R> — apply():");
        System.out.println("    lengthOf(\"Hello\"): "   + lengthOf.apply("Hello"));
        System.out.println("    intToStr(42): "          + intToStr.apply(42));
        System.out.println("    toUppercase(\"java\"): " + toUppercase.apply("java"));
        System.out.println("    parseInt(\"100\"): "     + parseInt.apply("100"));
        System.out.println("    composed: "              + lengthAsString.apply("Lambda"));

        // Consumer<T> — consumes T, returns void
        Consumer<String>   print   = System.out::println;
        Consumer<Employee> display = emp -> System.out.println("    " + emp);

        System.out.println("\n  ▶ Consumer<T> — accept():");
        print.accept("    Hello from Consumer!");

        // Supplier<T> — produces T, no input
        Supplier<List<String>> listFactory = ArrayList::new;
        Supplier<Double>       random      = Math::random;
        Supplier<String>       greeting    = () -> "Welcome to Java Lambdas!";

        System.out.println("\n  ▶ Supplier<T> — get():");
        List<String> newList = listFactory.get();
        newList.add("Element 1");
        System.out.println("    New list: " + newList);
        System.out.println("    greeting: " + greeting.get());
        System.out.println("    random:   " + String.format("%.4f", random.get()));

        // BiFunction<T,U,R>
        BiFunction<String, Integer, String> repeat = (s, n) -> s.repeat(n);
        BiFunction<Double, Double, Double>  hypotenuse = (a, b) -> Math.sqrt(a*a + b*b);

        System.out.println("\n  ▶ BiFunction<T,U,R>:");
        System.out.println("    repeat(\"ha\", 3): " + repeat.apply("ha", 3));
        System.out.println("    hypotenuse(3,4): "   + hypotenuse.apply(3.0, 4.0));

        // UnaryOperator / BinaryOperator
        UnaryOperator<Integer>  doubleIt = n -> n * 2;
        BinaryOperator<Integer> sum      = (a, b) -> a + b;

        System.out.println("\n  ▶ UnaryOperator & BinaryOperator:");
        System.out.println("    doubleIt(7): " + doubleIt.apply(7));
        System.out.println("    sum(10, 25): " + sum.apply(10, 25));

        // ── 3. Lambdas with Collections ─────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  3. LAMBDAS WITH COLLECTIONS             ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Employee> employees = Arrays.asList(
            new Employee("Ravi",   "Engineering", 75000, 30),
            new Employee("Priya",  "HR",          65000, 25),
            new Employee("Kiran",  "Engineering", 85000, 35),
            new Employee("Asha",   "Marketing",   70000, 28),
            new Employee("Rahul",  "Engineering", 55000, 22),
            new Employee("Sneha",  "HR",          60000, 27)
        );

        System.out.println("\n  All employees:");
        employees.forEach(display);

        // Sort with lambda
        List<Employee> bySalary = new ArrayList<>(employees);
        bySalary.sort((a, b) -> Double.compare(b.salary, a.salary));
        System.out.println("\n  Sorted by salary (desc):");
        bySalary.forEach(display);

        // ── 4. Custom Validator using lambda ────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  4. CUSTOM VALIDATOR (Composable)        ║");
        System.out.println("╚══════════════════════════════════════════╝");

        Validator<String> notEmpty   = s -> !s.isEmpty();
        Validator<String> minLength  = s -> s.length() >= 8;
        Validator<String> hasUpper   = s -> s.chars().anyMatch(Character::isUpperCase);
        Validator<String> hasDigit   = s -> s.chars().anyMatch(Character::isDigit);

        Validator<String> strongPassword = notEmpty.and(minLength).and(hasUpper).and(hasDigit);

        String[] passwords = {"pass", "Password1", "password", "P@ssw0rd"};
        for (String pwd : passwords) {
            System.out.println("  \"" + pwd + "\" → " + (strongPassword.isValid(pwd) ? "✔ STRONG" : "✗ WEAK"));
        }

        // ── 5. Method References ─────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  5. METHOD REFERENCES                    ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<String> names = Arrays.asList("Ravi", "Priya", "Kiran", "Asha", "Rahul");

        // Static method reference
        names.stream()
             .map(String::toUpperCase)             // instance method ref
             .forEach(System.out::println);        // static method ref

        // Constructor reference
        Function<String, StringBuilder> sbFactory = StringBuilder::new;
        StringBuilder sb = sbFactory.apply("Hello Lambda!");
        System.out.println("\n  Constructor ref: " + sb);

        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  SUMMARY                                 ║");
        System.out.println("╚══════════════════════════════════════════╝");
        System.out.println("  Lambda        → (a,b) -> a+b | concise anonymous function");
        System.out.println("  @FunctionalInterface → single abstract method interface");
        System.out.println("  Predicate<T>  → returns boolean (isValid, filter)");
        System.out.println("  Function<T,R> → transforms T to R (map, convert)");
        System.out.println("  Consumer<T>   → accepts T, returns nothing (forEach)");
        System.out.println("  Supplier<T>   → returns T, no input (factory)");
        System.out.println("  Method ref    → ClassName::method (shorthand lambda)");
    }
}
