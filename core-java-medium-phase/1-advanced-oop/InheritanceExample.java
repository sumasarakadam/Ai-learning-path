/**
 * Advanced OOP Concepts - Inheritance and Method Overriding
 * 
 * This class demonstrates:
 * 1. Inheritance (extends keyword)
 * 2. Method Overriding
 * 3. super keyword usage
 * 4. Runtime Polymorphism
 * 5. Dynamic Method Dispatch
 */

// Base class (Parent class)
class Animal {
    protected String name;
    protected int age;
    protected String species;
    
    // Constructor
    public Animal(String name, int age, String species) {
        this.name = name;
        this.age = age;
        this.species = species;
    }
    
    // Default constructor
    public Animal() {
        this("Unknown", 0, "Unknown");
    }
    
    // Getter methods
    public String getName() { return name; }
    public int getAge() { return age; }
    public String getSpecies() { return species; }
    
    // Virtual method - can be overridden by subclasses
    public void makeSound() {
        System.out.println(name + " makes a generic animal sound");
    }
    
    // Virtual method for movement
    public void move() {
        System.out.println(name + " is moving");
    }
    
    // Final method - cannot be overridden
    public final void breathe() {
        System.out.println(name + " is breathing");
    }
    
    @Override
    public String toString() {
        return "Animal{" +
                "name='" + name + '\'' +
                ", age=" + age +
                ", species='" + species + '\'' +
                '}';
    }
}

// Derived class (Child class) - inherits from Animal
class Dog extends Animal {
    private String breed;
    private boolean isTrained;
    
    // Constructor using super
    public Dog(String name, int age, String breed, boolean isTrained) {
        super(name, age, "Dog"); // Call parent constructor
        this.breed = breed;
        this.isTrained = isTrained;
    }
    
    // Default constructor
    public Dog() {
        super(); // Call parent default constructor
        this.breed = "Unknown";
        this.isTrained = false;
    }
    
    // Method overriding - provides specific implementation
    @Override
    public void makeSound() {
        System.out.println(name + " barks: Woof! Woof!");
    }
    
    // Method overriding with super call
    @Override
    public void move() {
        super.move(); // Call parent method first
        System.out.println(name + " is running with wagging tail");
    }
    
    // New method specific to Dog class
    public void wagTail() {
        System.out.println(name + " is wagging its tail happily");
    }
    
    // Method to demonstrate super keyword for accessing parent members
    public void showParentInfo() {
        System.out.println("Parent class info:");
        System.out.println("  Name: " + super.getName());
        System.out.println("  Age: " + super.getAge());
        System.out.println("  Species: " + super.getSpecies());
    }
    
    // Getter methods
    public String getBreed() { return breed; }
    public boolean isTrained() { return isTrained; }
    
    @Override
    public String toString() {
        return "Dog{" +
                "name='" + name + '\'' +
                ", age=" + age +
                ", breed='" + breed + '\'' +
                ", isTrained=" + isTrained +
                '}';
    }
}

// Another derived class
class Cat extends Animal {
    private String color;
    private boolean isIndoor;
    
    // Constructor
    public Cat(String name, int age, String color, boolean isIndoor) {
        super(name, age, "Cat"); // Call parent constructor
        this.color = color;
        this.isIndoor = isIndoor;
    }
    
    // Method overriding
    @Override
    public void makeSound() {
        System.out.println(name + " meows: Meow! Meow!");
    }
    
    // Method overriding
    @Override
    public void move() {
        System.out.println(name + " is moving silently with grace");
    }
    
    // Cat-specific method
    public void purr() {
        System.out.println(name + " is purring contentedly");
    }
    
    // Cat-specific method
    public void scratch() {
        System.out.println(name + " is scratching the furniture");
    }
    
    public String getColor() { return color; }
    public boolean isIndoor() { return isIndoor; }
    
    @Override
    public String toString() {
        return "Cat{" +
                "name='" + name + '\'' +
                ", age=" + age +
                ", color='" + color + '\'' +
                ", isIndoor=" + isIndoor +
                '}';
    }
}

// Another derived class
class Bird extends Animal {
    private String wingColor;
    private boolean canFly;
    
    public Bird(String name, int age, String wingColor, boolean canFly) {
        super(name, age, "Bird");
        this.wingColor = wingColor;
        this.canFly = canFly;
    }
    
    @Override
    public void makeSound() {
        System.out.println(name + " chirps: Tweet! Tweet!");
    }
    
    @Override
    public void move() {
        if (canFly) {
            System.out.println(name + " is flying in the sky");
        } else {
            System.out.println(name + " is hopping on the ground");
        }
    }
    
    public void fly() {
        if (canFly) {
            System.out.println(name + " is soaring through the air");
        } else {
            System.out.println(name + " cannot fly");
        }
    }
    
    public String getWingColor() { return wingColor; }
    public boolean canFly() { return canFly; }
    
    @Override
    public String toString() {
        return "Bird{" +
                "name='" + name + '\'' +
                ", age=" + age +
                ", wingColor='" + wingColor + '\'' +
                ", canFly=" + canFly +
                '}';
    }
}

/**
 * Demonstrates Runtime Polymorphism and Dynamic Method Dispatch
 */
class PolymorphismDemo {
    
    /**
     * Method that accepts Animal reference but can work with any subclass
     */
    public static void demonstrateAnimalBehavior(Animal animal) {
        System.out.println("\n--- Demonstrating " + animal.getClass().getSimpleName() + " ---");
        System.out.println("Animal: " + animal);
        
        // Runtime polymorphism - method call is resolved at runtime
        animal.makeSound(); // Calls overridden method based on actual object type
        animal.move();      // Calls overridden method based on actual object type
        animal.breathe();   // Calls final method from parent class
        
        // Type-specific behavior using instanceof
        if (animal instanceof Dog) {
            Dog dog = (Dog) animal; // Downcasting
            dog.wagTail();
            dog.showParentInfo();
        } else if (animal instanceof Cat) {
            Cat cat = (Cat) animal; // Downcasting
            cat.purr();
            cat.scratch();
        } else if (animal instanceof Bird) {
            Bird bird = (Bird) animal; // Downcasting
            bird.fly();
        }
    }
    
    /**
     * Demonstrates array of parent type holding child objects
     */
    public static void demonstrateArrayPolymorphism() {
        System.out.println("\n=== Array Polymorphism Demo ===");
        
        // Array of Animal references can hold any Animal subclass
        Animal[] animals = new Animal[5];
        animals[0] = new Dog("Buddy", 3, "Golden Retriever", true);
        animals[1] = new Cat("Whiskers", 2, "White", true);
        animals[2] = new Bird("Tweety", 1, "Yellow", true);
        animals[3] = new Dog("Rex", 5, "German Shepherd", false);
        animals[4] = new Cat("Fluffy", 4, "Black", false);
        
        // Process all animals polymorphically
        for (Animal animal : animals) {
            demonstrateAnimalBehavior(animal);
        }
    }
    
    /**
     * Demonstrates method overloading vs method overriding
     */
    public static void demonstrateOverloading() {
        System.out.println("\n=== Method Overloading Demo ===");
        
        Dog dog = new Dog("Max", 2, "Labrador", true);
        
        // Method overloading - same method name, different parameters
        dog.makeSound();           // Calls overridden method
        dog.makeSound("Loud");     // Calls overloaded method if it exists
        dog.makeSound("Very", "Loud"); // Calls another overloaded method if it exists
    }
}

/**
 * Employee Hierarchy - Real-world example
 */
class Employee {
    protected String name;
    protected String employeeId;
    protected double baseSalary;
    
    public Employee(String name, String employeeId, double baseSalary) {
        this.name = name;
        this.employeeId = employeeId;
        this.baseSalary = baseSalary;
    }
    
    // Virtual method for calculating salary
    public double calculateSalary() {
        return baseSalary;
    }
    
    public void displayInfo() {
        System.out.println("Employee: " + name + ", ID: " + employeeId + ", Salary: $" + calculateSalary());
    }
}

class Manager extends Employee {
    private double bonus;
    
    public Manager(String name, String employeeId, double baseSalary, double bonus) {
        super(name, employeeId, baseSalary);
        this.bonus = bonus;
    }
    
    @Override
    public double calculateSalary() {
        return baseSalary + bonus;
    }
    
    @Override
    public void displayInfo() {
        super.displayInfo(); // Call parent method
        System.out.println("  Bonus: $" + bonus);
    }
}

class Developer extends Employee {
    private String programmingLanguage;
    private int experienceYears;
    
    public Developer(String name, String employeeId, double baseSalary, String programmingLanguage, int experienceYears) {
        super(name, employeeId, baseSalary);
        this.programmingLanguage = programmingLanguage;
        this.experienceYears = experienceYears;
    }
    
    @Override
    public double calculateSalary() {
        // Developers get experience-based salary increase
        return baseSalary + (experienceYears * 1000);
    }
    
    public void writeCode() {
        System.out.println(name + " is writing code in " + programmingLanguage);
    }
}

public class InheritanceExample {
    public static void main(String[] args) {
        System.out.println("=== Advanced OOP Concepts - Inheritance & Polymorphism ===");
        
        // Create objects
        Dog dog = new Dog("Buddy", 3, "Golden Retriever", true);
        Cat cat = new Cat("Whiskers", 2, "White", true);
        Bird bird = new Bird("Tweety", 1, "Yellow", true);
        
        // Demonstrate individual objects
        System.out.println("\n--- Individual Object Demonstration ---");
        dog.makeSound();
        dog.move();
        dog.wagTail();
        
        cat.makeSound();
        cat.move();
        cat.purr();
        
        bird.makeSound();
        bird.move();
        bird.fly();
        
        // Demonstrate polymorphism
        PolymorphismDemo.demonstrateAnimalBehavior(dog);
        PolymorphismDemo.demonstrateAnimalBehavior(cat);
        PolymorphismDemo.demonstrateAnimalBehavior(bird);
        
        // Demonstrate array polymorphism
        PolymorphismDemo.demonstrateArrayPolymorphism();
        
        // Employee hierarchy demonstration
        System.out.println("\n=== Employee Hierarchy Demo ===");
        Employee[] employees = new Employee[3];
        employees[0] = new Employee("John Doe", "E001", 50000);
        employees[1] = new Manager("Jane Smith", "M001", 70000, 15000);
        employees[2] = new Developer("Bob Johnson", "D001", 60000, "Java", 5);
        
        for (Employee emp : employees) {
            emp.displayInfo();
            if (emp instanceof Developer) {
                Developer dev = (Developer) emp;
                dev.writeCode();
            }
        }
        
        System.out.println("\n=== Key Concepts Demonstrated ===");
        System.out.println("1. Inheritance: Child classes inherit from parent");
        System.out.println("2. Method Overriding: Child classes provide specific implementations");
        System.out.println("3. super keyword: Access parent class members and constructors");
        System.out.println("4. Runtime Polymorphism: Method calls resolved at runtime");
        System.out.println("5. Dynamic Method Dispatch: Actual object type determines method execution");
        System.out.println("6. instanceof: Type checking before casting");
    }
}