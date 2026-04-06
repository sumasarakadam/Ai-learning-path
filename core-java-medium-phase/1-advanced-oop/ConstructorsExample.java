/**
 * Advanced OOP Concepts - Constructor Examples
 * 
 * This class demonstrates:
 * 1. Default Constructor
 * 2. Parameterized Constructor  
 * 3. Constructor Overloading
 * 4. this keyword usage
 * 5. Constructor chaining
 */

public class ConstructorsExample {
    
    // Instance variables
    private String name;
    private int age;
    private String email;
    
    /**
     * Default Constructor
     * - No parameters
     * - Initializes with default values
     * - Called when no arguments are provided
     */
    public ConstructorsExample() {
        this.name = "Unknown";
        this.age = 0;
        this.email = "no-email@example.com";
        System.out.println("Default constructor called");
    }
    
    /**
     * Parameterized Constructor (Single parameter)
     * - Takes name as parameter
     * - Sets default values for other fields
     */
    public ConstructorsExample(String name) {
        this.name = name;
        this.age = 18; // Default age for named objects
        this.email = "unknown@example.com";
        System.out.println("Single parameter constructor called for: " + name);
    }
    
    /**
     * Parameterized Constructor (Two parameters)
     * - Takes name and age as parameters
     * - Uses this() to call single parameter constructor
     */
    public ConstructorsExample(String name, int age) {
        this(name); // Constructor chaining - calls single parameter constructor
        this.age = age; // Override the default age
        this.email = name.toLowerCase().replace(" ", "") + "@example.com";
        System.out.println("Two parameter constructor called for: " + name + ", age: " + age);
    }
    
    /**
     * Parameterized Constructor (All parameters)
     * - Takes all instance variables as parameters
     * - Most comprehensive constructor
     */
    public ConstructorsExample(String name, int age, String email) {
        this.name = name;
        this.age = age;
        this.email = email;
        System.out.println("Full parameter constructor called for: " + name);
    }
    
    /**
     * Copy Constructor
     * - Takes an object of the same class as parameter
     * - Creates a new object with same values
     */
    public ConstructorsExample(ConstructorsExample other) {
        this.name = other.name;
        this.age = other.age;
        this.email = other.email;
        System.out.println("Copy constructor called for: " + name);
    }
    
    // Getter methods
    public String getName() {
        return name;
    }
    
    public int getAge() {
        return age;
    }
    
    public String getEmail() {
        return email;
    }
    
    // Setter methods with validation
    public void setName(String name) {
        if (name != null && !name.trim().isEmpty()) {
            this.name = name;
        } else {
            System.out.println("Invalid name provided");
        }
    }
    
    public void setAge(int age) {
        if (age >= 0 && age <= 150) {
            this.age = age;
        } else {
            System.out.println("Invalid age: " + age);
        }
    }
    
    public void setEmail(String email) {
        if (email != null && email.contains("@")) {
            this.email = email;
        } else {
            System.out.println("Invalid email format");
        }
    }
    
    @Override
    public String toString() {
        return "ConstructorsExample{" +
                "name='" + name + '\'' +
                ", age=" + age +
                ", email='" + email + '\'' +
                '}';
    }
    
    /**
     * Demonstrates all constructor types
     */
    public static void demonstrateConstructors() {
        System.out.println("=== Constructor Demonstration ===\n");
        
        // 1. Default Constructor
        System.out.println("1. Default Constructor:");
        ConstructorsExample defaultObj = new ConstructorsExample();
        System.out.println("Created: " + defaultObj);
        System.out.println();
        
        // 2. Single Parameter Constructor
        System.out.println("2. Single Parameter Constructor:");
        ConstructorsExample namedObj = new ConstructorsExample("Alice");
        System.out.println("Created: " + namedObj);
        System.out.println();
        
        // 3. Two Parameter Constructor
        System.out.println("3. Two Parameter Constructor:");
        ConstructorsExample personObj = new ConstructorsExample("Bob", 25);
        System.out.println("Created: " + personObj);
        System.out.println();
        
        // 4. Full Parameter Constructor
        System.out.println("4. Full Parameter Constructor:");
        ConstructorsExample completeObj = new ConstructorsExample("Charlie", 30, "charlie@example.com");
        System.out.println("Created: " + completeObj);
        System.out.println();
        
        // 5. Copy Constructor
        System.out.println("5. Copy Constructor:");
        ConstructorsExample copyObj = new ConstructorsExample(completeObj);
        System.out.println("Created: " + copyObj);
        System.out.println();
        
        // Demonstrating this keyword usage
        System.out.println("6. this keyword demonstration:");
        ConstructorsExample thisDemo = new ConstructorsExample();
        thisDemo.setName("David");
        thisDemo.setAge(35);
        thisDemo.setEmail("david@example.com");
        System.out.println("Updated object: " + thisDemo);
    }
    
    public static void main(String[] args) {
        demonstrateConstructors();
    }
}

/**
 * Student Class - Real-world example using constructors
 */
class Student {
    private String studentId;
    private String name;
    private int grade;
    private String email;
    private static int studentCounter = 0;
    
    // Default constructor
    public Student() {
        this.studentId = "S" + (++studentCounter);
        this.name = "Unknown";
        this.grade = 0;
        this.email = studentId + "@school.edu";
    }
    
    // Constructor with name only
    public Student(String name) {
        this(); // Call default constructor first
        this.name = name;
    }
    
    // Constructor with name and grade
    public Student(String name, int grade) {
        this(name); // Call single parameter constructor
        this.grade = grade;
    }
    
    // Full constructor
    public Student(String studentId, String name, int grade, String email) {
        this.studentId = studentId;
        this.name = name;
        this.grade = grade;
        this.email = email;
        if (studentId.startsWith("S")) {
            studentCounter++; // Only increment for new students
        }
    }
    
    // Getters and setters
    public String getStudentId() { return studentId; }
    public String getName() { return name; }
    public int getGrade() { return grade; }
    public String getEmail() { return email; }
    
    public void setGrade(int grade) {
        if (grade >= 0 && grade <= 100) {
            this.grade = grade;
        }
    }
    
    @Override
    public String toString() {
        return String.format("Student{ID='%s', Name='%s', Grade=%d, Email='%s'}", 
                           studentId, name, grade, email);
    }
    
    public static int getTotalStudents() {
        return studentCounter;
    }
}