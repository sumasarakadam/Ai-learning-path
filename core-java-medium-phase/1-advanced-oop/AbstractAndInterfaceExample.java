/**
 * Advanced OOP Concepts - Abstract Classes and Interfaces
 * 
 * This class demonstrates:
 * 1. Abstract Classes
 * 2. Abstract Methods
 * 3. Interfaces
 * 4. Multiple Inheritance using Interfaces
 * 5. Implementation of abstract methods
 */

// Abstract class - cannot be instantiated directly
abstract class Shape {
    protected String color;
    protected boolean filled;
    
    // Constructor
    public Shape(String color, boolean filled) {
        this.color = color;
        this.filled = filled;
    }
    
    // Abstract methods - must be implemented by subclasses
    public abstract double getArea();
    public abstract double getPerimeter();
    
    // Concrete method - can be inherited as is
    public void displayInfo() {
        System.out.println("Shape Info:");
        System.out.println("  Color: " + color);
        System.out.println("  Filled: " + filled);
        System.out.println("  Area: " + getArea());
        System.out.println("  Perimeter: " + getPerimeter());
    }
    
    // Getter and setter methods
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public boolean isFilled() { return filled; }
    public void setFilled(boolean filled) { this.filled = filled; }
}

// Concrete class extending abstract class
class Circle extends Shape {
    private double radius;
    
    public Circle(String color, boolean filled, double radius) {
        super(color, filled);
        this.radius = radius;
    }
    
    @Override
    public double getArea() {
        return Math.PI * radius * radius;
    }
    
    @Override
    public double getPerimeter() {
        return 2 * Math.PI * radius;
    }
    
    public double getRadius() { return radius; }
    public void setRadius(double radius) { this.radius = radius; }
    
    @Override
    public String toString() {
        return "Circle{" +
                "radius=" + radius +
                ", color='" + color + '\'' +
                ", filled=" + filled +
                '}';
    }
}

// Another concrete class extending abstract class
class Rectangle extends Shape {
    private double width;
    private double height;
    
    public Rectangle(String color, boolean filled, double width, double height) {
        super(color, filled);
        this.width = width;
        this.height = height;
    }
    
    @Override
    public double getArea() {
        return width * height;
    }
    
    @Override
    public double getPerimeter() {
        return 2 * (width + height);
    }
    
    public double getWidth() { return width; }
    public void setWidth(double width) { this.width = width; }
    public double getHeight() { return height; }
    public void setHeight(double height) { this.height = height; }
    
    @Override
    public String toString() {
        return "Rectangle{" +
                "width=" + width +
                ", height=" + height +
                ", color='" + color + '\'' +
                ", filled=" + filled +
                '}';
    }
}

// Interface - defines contract that implementing classes must follow
interface Drawable {
    // Interface methods are implicitly public and abstract
    void draw();
    void erase();
    
    // Default method - provides default implementation
    default void displayInstructions() {
        System.out.println("Instructions: Use draw() to render and erase() to clear");
    }
    
    // Static method - belongs to interface itself
    static void showInterfaceInfo() {
        System.out.println("Drawable interface provides drawing capabilities");
    }
}

// Another interface
interface Movable {
    void move(double x, double y);
    void stop();
    
    default void showMovementInfo() {
        System.out.println("Movement interface provides object movement capabilities");
    }
}

// Interface extending another interface
interface InteractiveShape extends Drawable, Movable {
    void resize(double factor);
    void rotate(double angle);
}

// Class implementing multiple interfaces
class InteractiveCircle extends Circle implements InteractiveShape {
    
    private double x, y; // Position coordinates
    
    public InteractiveCircle(String color, boolean filled, double radius, double x, double y) {
        super(color, filled, radius);
        this.x = x;
        this.y = y;
    }
    
    // Implementation of Drawable interface methods
    @Override
    public void draw() {
        System.out.println("Drawing circle at (" + x + ", " + y + ") with radius " + getRadius());
    }
    
    @Override
    public void erase() {
        System.out.println("Erasing circle at (" + x + ", " + y + ")");
    }
    
    // Implementation of Movable interface methods
    @Override
    public void move(double newX, double newY) {
        System.out.println("Moving circle from (" + x + ", " + y + ") to (" + newX + ", " + newY + ")");
        this.x = newX;
        this.y = newY;
    }
    
    @Override
    public void stop() {
        System.out.println("Circle stopped at (" + x + ", " + y + ")");
    }
    
    // Implementation of InteractiveShape interface methods
    @Override
    public void resize(double factor) {
        double newRadius = getRadius() * factor;
        setRadius(newRadius);
        System.out.println("Resized circle radius to: " + newRadius);
    }
    
    @Override
    public void rotate(double angle) {
        System.out.println("Rotating circle by " + angle + " degrees");
    }
    
    // Override default methods if needed
    @Override
    public void displayInstructions() {
        System.out.println("Interactive Circle Instructions:");
        System.out.println("- Use draw() to render the circle");
        System.out.println("- Use move() to change position");
        System.out.println("- Use resize() to change size");
        System.out.println("- Use rotate() to change orientation");
    }
}

// Functional Interface - interface with single abstract method
@FunctionalInterface
interface Calculator {
    double calculate(double a, double b);
    
    // Can have default and static methods
    default void showCalculationType() {
        System.out.println("Performing calculation");
    }
    
    static void showCalculatorInfo() {
        System.out.println("Calculator interface for mathematical operations");
    }
}

// Bank Account Hierarchy - Real-world example
abstract class BankAccount {
    protected String accountNumber;
    protected double balance;
    protected String accountHolderName;
    
    public BankAccount(String accountNumber, String accountHolderName, double initialBalance) {
        this.accountNumber = accountNumber;
        this.accountHolderName = accountHolderName;
        this.balance = initialBalance;
    }
    
    // Abstract methods
    public abstract void calculateInterest();
    public abstract void displayAccountInfo();
    
    // Concrete methods
    public void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
            System.out.println("Deposited: $" + amount + ", New Balance: $" + balance);
        } else {
            System.out.println("Invalid deposit amount");
        }
    }
    
    public boolean withdraw(double amount) {
        if (amount > 0 && amount <= balance) {
            balance -= amount;
            System.out.println("Withdrawn: $" + amount + ", New Balance: $" + balance);
            return true;
        } else {
            System.out.println("Insufficient funds or invalid amount");
            return false;
        }
    }
    
    public double getBalance() { return balance; }
    public String getAccountNumber() { return accountNumber; }
    public String getAccountHolderName() { return accountHolderName; }
}

class SavingsAccount extends BankAccount {
    private double interestRate;
    
    public SavingsAccount(String accountNumber, String accountHolderName, double initialBalance, double interestRate) {
        super(accountNumber, accountHolderName, initialBalance);
        this.interestRate = interestRate;
    }
    
    @Override
    public void calculateInterest() {
        double interest = balance * interestRate / 100;
        balance += interest;
        System.out.println("Interest calculated: $" + interest + ", New Balance: $" + balance);
    }
    
    @Override
    public void displayAccountInfo() {
        System.out.println("\n=== Savings Account Info ===");
        System.out.println("Account Number: " + accountNumber);
        System.out.println("Account Holder: " + accountHolderName);
        System.out.println("Balance: $" + balance);
        System.out.println("Interest Rate: " + interestRate + "%");
    }
}

class CheckingAccount extends BankAccount {
    private double transactionFee;
    private int transactionCount;
    
    public CheckingAccount(String accountNumber, String accountHolderName, double initialBalance, double transactionFee) {
        super(accountNumber, accountHolderName, initialBalance);
        this.transactionFee = transactionFee;
        this.transactionCount = 0;
    }
    
    @Override
    public void calculateInterest() {
        // Checking accounts typically don't earn interest
        System.out.println("No interest earned on checking account");
    }
    
    @Override
    public void displayAccountInfo() {
        System.out.println("\n=== Checking Account Info ===");
        System.out.println("Account Number: " + accountNumber);
        System.out.println("Account Holder: " + accountHolderName);
        System.out.println("Balance: $" + balance);
        System.out.println("Transaction Fee: $" + transactionFee);
        System.out.println("Transaction Count: " + transactionCount);
    }
    
    @Override
    public boolean withdraw(double amount) {
        boolean success = super.withdraw(amount);
        if (success) {
            balance -= transactionFee; // Deduct transaction fee
            transactionCount++;
            System.out.println("Transaction fee applied: $" + transactionFee);
        }
        return success;
    }
}

public class AbstractAndInterfaceExample {
    public static void main(String[] args) {
        System.out.println("=== Abstract Classes and Interfaces Demo ===");
        
        // Working with abstract classes
        System.out.println("\n--- Abstract Class Examples ---");
        
        Shape[] shapes = new Shape[3];
        shapes[0] = new Circle("Red", true, 5.0);
        shapes[1] = new Rectangle("Blue", false, 4.0, 6.0);
        shapes[2] = new Circle("Green", true, 3.0);
        
        for (Shape shape : shapes) {
            shape.displayInfo();
            System.out.println();
        }
        
        // Working with interfaces
        System.out.println("--- Interface Examples ---");
        
        Drawable drawable = new InteractiveCircle("Yellow", true, 4.0, 10.0, 20.0);
        drawable.draw();
        drawable.displayInstructions();
        Drawable.showInterfaceInfo();
        
        // Working with multiple interfaces
        System.out.println("\n--- Multiple Interface Implementation ---");
        
        InteractiveShape interactiveShape = new InteractiveCircle("Purple", false, 6.0, 0.0, 0.0);
        interactiveShape.draw();
        interactiveShape.move(10.0, 15.0);
        interactiveShape.resize(1.5);
        interactiveShape.rotate(45.0);
        interactiveShape.erase();
        
        // Functional interface example
        System.out.println("\n--- Functional Interface Example ---");
        
        Calculator addCalculator = (a, b) -> a + b;
        Calculator multiplyCalculator = (a, b) -> a * b;
        Calculator divideCalculator = (a, b) -> b != 0 ? a / b : 0;
        
        System.out.println("Addition: " + addCalculator.calculate(10, 5));
        System.out.println("Multiplication: " + multiplyCalculator.calculate(10, 5));
        System.out.println("Division: " + divideCalculator.calculate(10, 5));
        
        // Bank account hierarchy
        System.out.println("\n--- Bank Account Hierarchy ---");
        
        BankAccount[] accounts = new BankAccount[3];
        accounts[0] = new SavingsAccount("SA001", "John Doe", 1000.0, 2.5);
        accounts[1] = new CheckingAccount("CA001", "Jane Smith", 500.0, 2.0);
        accounts[2] = new SavingsAccount("SA002", "Bob Johnson", 2000.0, 3.0);
        
        for (BankAccount account : accounts) {
            account.displayAccountInfo();
            account.deposit(500.0);
            account.calculateInterest();
            account.withdraw(200.0);
        }
        
        System.out.println("\n=== Key Concepts Demonstrated ===");
        System.out.println("1. Abstract Classes: Partial abstraction, can have concrete methods");
        System.out.println("2. Abstract Methods: Must be implemented by subclasses");
        System.out.println("3. Interfaces: Complete abstraction, defines contracts");
        System.out.println("4. Multiple Inheritance: Classes can implement multiple interfaces");
        System.out.println("5. Default Methods: Interfaces can provide default implementations");
        System.out.println("6. Functional Interfaces: Single abstract method interfaces");
        System.out.println("7. Interface Inheritance: Interfaces can extend other interfaces");
    }
}