/**
 * ============================================================
 * TOPIC 10: STREAM API (Java 8)
 * ============================================================
 *
 * Stream = sequence of elements supporting functional-style operations.
 * Streams do NOT store data — they process data from a source (Collection, Array, etc.)
 *
 * Stream pipeline:
 *   Source → Intermediate operations → Terminal operation
 *
 * INTERMEDIATE OPS (lazy, return Stream):
 *   filter(Predicate)       → keep elements matching condition
 *   map(Function)           → transform each element
 *   flatMap(Function)       → flatten nested structures
 *   distinct()              → remove duplicates
 *   sorted()                → sort elements
 *   sorted(Comparator)      → sort with custom order
 *   limit(n)                → take first n elements
 *   skip(n)                 → skip first n elements
 *   peek(Consumer)          → inspect without modifying (debug)
 *
 * TERMINAL OPS (eager, trigger processing, return result):
 *   forEach(Consumer)       → iterate each element
 *   collect(Collector)      → gather into collection
 *   count()                 → count elements
 *   findFirst()             → first element (Optional)
 *   findAny()               → any element (Optional)
 *   reduce(op)              → aggregate to single value
 *   min(Comparator)         → minimum element (Optional)
 *   max(Comparator)         → maximum element (Optional)
 *   anyMatch(Predicate)     → true if any element matches
 *   allMatch(Predicate)     → true if all elements match
 *   noneMatch(Predicate)    → true if no elements match
 *   toArray()               → convert to array
 *
 * Collectors:
 *   Collectors.toList()
 *   Collectors.toSet()
 *   Collectors.toMap(k, v)
 *   Collectors.joining()
 *   Collectors.groupingBy()
 *   Collectors.partitioningBy()
 *   Collectors.counting()
 *   Collectors.averagingInt/Double()
 *   Collectors.summingInt/Double()
 */

import java.util.*;
import java.util.stream.*;
import java.util.function.*;

// Employee class for examples
class Employee {
    String name;
    String department;
    double salary;
    int    age;
    String city;

    public Employee(String name, String department, double salary, int age, String city) {
        this.name       = name;
        this.department = department;
        this.salary     = salary;
        this.age        = age;
        this.city       = city;
    }

    public String getName()       { return name; }
    public String getDepartment() { return department; }
    public double getSalary()     { return salary; }
    public int    getAge()        { return age; }
    public String getCity()       { return city; }

    @Override
    public String toString() {
        return String.format("%-12s %-12s ₹%6.0f age:%-3d %s", name, department, salary, age, city);
    }
}

public class StreamAPIExample {

    // Sample data
    static List<Employee> getEmployees() {
        return Arrays.asList(
            new Employee("Ravi",    "Engineering", 75000, 30, "Bangalore"),
            new Employee("Priya",   "HR",          65000, 25, "Mumbai"),
            new Employee("Kiran",   "Engineering", 85000, 35, "Bangalore"),
            new Employee("Asha",    "Marketing",   70000, 28, "Delhi"),
            new Employee("Rahul",   "Engineering", 55000, 22, "Hyderabad"),
            new Employee("Sneha",   "HR",          60000, 27, "Mumbai"),
            new Employee("Vikram",  "Marketing",   80000, 32, "Bangalore"),
            new Employee("Anita",   "Engineering", 90000, 38, "Delhi"),
            new Employee("Suresh",  "Finance",     72000, 33, "Chennai"),
            new Employee("Lakshmi", "Finance",     68000, 29, "Chennai")
        );
    }

    // ─────────────────────────────────────────────
    // 1. STREAM CREATION
    // ─────────────────────────────────────────────
    static void demonstrateCreation() {
        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║  1. STREAM CREATION                      ║");
        System.out.println("╚══════════════════════════════════════════╝");

        // From collection
        List<String> list = Arrays.asList("Java", "Python", "C++", "Go");
        Stream<String> fromCollection = list.stream();

        // From array
        String[] array = {"Alpha", "Beta", "Gamma"};
        Stream<String> fromArray = Arrays.stream(array);

        // Stream.of()
        Stream<Integer> ofStream = Stream.of(1, 2, 3, 4, 5);

        // Stream.generate() — infinite, need limit
        Stream<Double> randoms = Stream.generate(Math::random).limit(3);

        // Stream.iterate() — infinite sequence
        Stream<Integer> evens = Stream.iterate(0, n -> n + 2).limit(6);

        // IntStream, LongStream, DoubleStream
        IntStream intRange    = IntStream.range(1, 6);       // 1,2,3,4,5
        IntStream intRangeClosed = IntStream.rangeClosed(1, 5); // 1,2,3,4,5

        System.out.println("  From collection: " + fromCollection.collect(Collectors.toList()));
        System.out.println("  From array:      " + fromArray.collect(Collectors.toList()));
        System.out.println("  Stream.of():     " + ofStream.collect(Collectors.toList()));
        System.out.println("  Randoms (3):     " + randoms.map(d -> String.format("%.3f",d)).collect(Collectors.toList()));
        System.out.println("  Evens (0..10):   " + evens.collect(Collectors.toList()));
        System.out.println("  IntStream 1-5:   " + intRange.boxed().collect(Collectors.toList()));
    }

    // ─────────────────────────────────────────────
    // 2. FILTER
    // ─────────────────────────────────────────────
    static void demonstrateFilter() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  2. FILTER — select matching elements    ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Employee> employees = getEmployees();

        // Engineers
        System.out.println("  Engineers:");
        employees.stream()
                 .filter(e -> e.getDepartment().equals("Engineering"))
                 .forEach(e -> System.out.println("    " + e));

        // High salary (>70000)
        System.out.println("\n  Salary > ₹70,000:");
        employees.stream()
                 .filter(e -> e.getSalary() > 70000)
                 .forEach(e -> System.out.println("    " + e.getName() + " ₹" + e.getSalary()));

        // Multiple filters — Engineering AND Bangalore
        System.out.println("\n  Engineering in Bangalore:");
        employees.stream()
                 .filter(e -> e.getDepartment().equals("Engineering"))
                 .filter(e -> e.getCity().equals("Bangalore"))
                 .forEach(e -> System.out.println("    " + e.getName() + " | " + e.getCity()));
    }

    // ─────────────────────────────────────────────
    // 3. MAP — transform elements
    // ─────────────────────────────────────────────
    static void demonstrateMap() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  3. MAP — transform each element         ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Employee> employees = getEmployees();

        // Extract names
        List<String> names = employees.stream()
                                      .map(Employee::getName)
                                      .collect(Collectors.toList());
        System.out.println("  Names: " + names);

        // Extract salaries and add 10% raise
        System.out.println("\n  Salaries after 10% raise:");
        employees.stream()
                 .map(e -> e.getName() + " → ₹" + e.getSalary() + " → ₹" + (e.getSalary() * 1.10))
                 .forEach(s -> System.out.println("    " + s));

        // String transformations
        List<String> words = Arrays.asList("java", "stream", "api", "lambda");
        System.out.println("\n  Words → uppercase + length:");
        words.stream()
             .map(s -> s.toUpperCase() + "(" + s.length() + ")")
             .forEach(s -> System.out.println("    " + s));

        // mapToInt, mapToDouble (primitive streams for performance)
        IntSummaryStatistics ageStats = employees.stream()
                                                  .mapToInt(Employee::getAge)
                                                  .summaryStatistics();
        System.out.println("\n  Age stats: min=" + ageStats.getMin()
                + " max=" + ageStats.getMax()
                + " avg=" + String.format("%.1f", ageStats.getAverage())
                + " sum=" + ageStats.getSum());
    }

    // ─────────────────────────────────────────────
    // 4. REDUCE — aggregate to single value
    // ─────────────────────────────────────────────
    static void demonstrateReduce() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  4. REDUCE — aggregate to one value      ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);

        // Sum
        int sum = numbers.stream().reduce(0, Integer::sum);
        System.out.println("  Sum of 1-10: " + sum);

        // Product
        long product = numbers.stream().reduce(1, (a, b) -> a * b);
        System.out.println("  Product:     " + product);

        // Max without reduce (using max())
        Optional<Integer> max = numbers.stream().max(Integer::compareTo);
        System.out.println("  Max:         " + max.orElse(0));

        // Total salary
        double totalSalary = getEmployees().stream()
                                           .mapToDouble(Employee::getSalary)
                                           .sum();
        System.out.println("  Total salary bill: ₹" + totalSalary);

        // String concatenation via reduce
        List<String> words = Arrays.asList("Java", "Stream", "API", "Is", "Powerful");
        String sentence = words.stream()
                               .reduce("", (a, b) -> a.isEmpty() ? b : a + " " + b);
        System.out.println("  Joined: \"" + sentence + "\"");
    }

    // ─────────────────────────────────────────────
    // 5. COLLECT — gather results
    // ─────────────────────────────────────────────
    static void demonstrateCollect() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  5. COLLECT — Collectors                 ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Employee> employees = getEmployees();

        // toList, toSet
        List<String> nameList = employees.stream()
                                         .map(Employee::getName)
                                         .collect(Collectors.toList());
        Set<String> deptSet  = employees.stream()
                                         .map(Employee::getDepartment)
                                         .collect(Collectors.toSet());
        System.out.println("  Names: " + nameList);
        System.out.println("  Depts: " + new TreeSet<>(deptSet));

        // joining
        String joinedNames = employees.stream()
                                      .map(Employee::getName)
                                      .collect(Collectors.joining(", ", "[", "]"));
        System.out.println("\n  Joined: " + joinedNames);

        // groupingBy — group employees by department
        Map<String, List<Employee>> byDept = employees.stream()
                                                       .collect(Collectors.groupingBy(Employee::getDepartment));
        System.out.println("\n  Grouped by Department:");
        byDept.entrySet().stream()
              .sorted(Map.Entry.comparingByKey())
              .forEach(entry -> {
                  System.out.println("  " + entry.getKey() + " (" + entry.getValue().size() + "):");
                  entry.getValue().forEach(e -> System.out.println("    → " + e.getName()));
              });

        // groupingBy + counting
        Map<String, Long> countByDept = employees.stream()
                                                   .collect(Collectors.groupingBy(
                                                       Employee::getDepartment, Collectors.counting()));
        System.out.println("\n  Count per dept: " + new TreeMap<>(countByDept));

        // groupingBy + averagingSalary
        Map<String, Double> avgSalaryByDept = employees.stream()
                                                         .collect(Collectors.groupingBy(
                                                             Employee::getDepartment,
                                                             Collectors.averagingDouble(Employee::getSalary)));
        System.out.println("  Avg salary/dept:");
        new TreeMap<>(avgSalaryByDept).forEach((dept, avg) ->
            System.out.printf("    %-15s → ₹%.0f%n", dept, avg));

        // partitioningBy — high vs low salary
        Map<Boolean, List<Employee>> partition = employees.stream()
                                                           .collect(Collectors.partitioningBy(
                                                               e -> e.getSalary() >= 75000));
        System.out.println("\n  Partition (salary >= ₹75000):");
        System.out.print("    High: ");
        System.out.println(partition.get(true).stream().map(Employee::getName).collect(Collectors.joining(", ")));
        System.out.print("    Low:  ");
        System.out.println(partition.get(false).stream().map(Employee::getName).collect(Collectors.joining(", ")));

        // toMap
        Map<String, Double> salaryMap = employees.stream()
                                                  .collect(Collectors.toMap(Employee::getName, Employee::getSalary));
        System.out.println("\n  Name → Salary map: " + new TreeMap<>(salaryMap));
    }

    // ─────────────────────────────────────────────
    // 6. SORTING & DISTINCT
    // ─────────────────────────────────────────────
    static void demonstrateSortingAndDistinct() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  6. SORTING & DISTINCT                   ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Employee> employees = getEmployees();

        // Sort by salary ascending
        System.out.println("  By salary (asc):");
        employees.stream()
                 .sorted(Comparator.comparingDouble(Employee::getSalary))
                 .map(e -> "    " + e.getName() + " ₹" + e.getSalary())
                 .forEach(System.out::println);

        // Sort by salary descending, then by name
        System.out.println("\n  By salary desc, then name:");
        employees.stream()
                 .sorted(Comparator.comparingDouble(Employee::getSalary)
                                   .reversed()
                                   .thenComparing(Employee::getName))
                 .limit(5)
                 .map(e -> "    " + e.getName() + " ₹" + e.getSalary())
                 .forEach(System.out::println);

        // Distinct cities
        System.out.println("\n  Distinct cities (sorted):");
        employees.stream()
                 .map(Employee::getCity)
                 .distinct()
                 .sorted()
                 .forEach(c -> System.out.println("    " + c));

        // Number operations
        List<Integer> nums = Arrays.asList(5, 3, 8, 1, 9, 2, 7, 3, 5, 8);
        System.out.println("\n  Numbers: " + nums);
        List<Integer> processed = nums.stream()
                                      .distinct()
                                      .sorted()
                                      .collect(Collectors.toList());
        System.out.println("  Distinct + sorted: " + processed);
    }

    // ─────────────────────────────────────────────
    // 7. MATCHING & FINDING
    // ─────────────────────────────────────────────
    static void demonstrateMatching() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  7. MATCHING & FINDING                   ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<Employee> employees = getEmployees();

        boolean anyEngineer   = employees.stream().anyMatch(e -> e.getDepartment().equals("Engineering"));
        boolean allAdults     = employees.stream().allMatch(e -> e.getAge() >= 18);
        boolean noneNegative  = employees.stream().noneMatch(e -> e.getSalary() < 0);

        System.out.println("  anyEngineer:   " + anyEngineer);
        System.out.println("  allAdults:     " + allAdults);
        System.out.println("  noneNegative:  " + noneNegative);

        // findFirst, findAny
        Optional<Employee> firstEng = employees.stream()
                                               .filter(e -> e.getDepartment().equals("Engineering"))
                                               .findFirst();
        firstEng.ifPresent(e -> System.out.println("  First Engineer: " + e.getName()));

        // count
        long hrCount = employees.stream()
                                .filter(e -> e.getDepartment().equals("HR"))
                                .count();
        System.out.println("  HR count: " + hrCount);

        // min, max
        Optional<Employee> topEarner   = employees.stream().max(Comparator.comparingDouble(Employee::getSalary));
        Optional<Employee> lowestEarner = employees.stream().min(Comparator.comparingDouble(Employee::getSalary));

        topEarner.ifPresent(e   -> System.out.println("  Top earner:   " + e.getName() + " ₹" + e.getSalary()));
        lowestEarner.ifPresent(e -> System.out.println("  Lowest earner:" + e.getName() + " ₹" + e.getSalary()));
    }

    // ─────────────────────────────────────────────
    // 8. FLATMAP
    // ─────────────────────────────────────────────
    static void demonstrateFlatMap() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  8. FLATMAP — flatten nested streams     ║");
        System.out.println("╚══════════════════════════════════════════╝");

        List<List<Integer>> nested = Arrays.asList(
            Arrays.asList(1, 2, 3),
            Arrays.asList(4, 5, 6),
            Arrays.asList(7, 8, 9)
        );

        // Without flatMap: Stream<List<Integer>>
        // With flatMap:    Stream<Integer>
        List<Integer> flat = nested.stream()
                                   .flatMap(Collection::stream)
                                   .collect(Collectors.toList());
        System.out.println("  Nested: " + nested);
        System.out.println("  Flat:   " + flat);

        // Extract all unique words from multiple sentences
        List<String> sentences = Arrays.asList(
            "Java Stream API is powerful",
            "Lambda expressions make Java clean",
            "Java is popular for backend"
        );

        List<String> uniqueWords = sentences.stream()
                                            .flatMap(s -> Arrays.stream(s.split(" ")))
                                            .distinct()
                                            .sorted()
                                            .collect(Collectors.toList());
        System.out.println("\n  All unique words: " + uniqueWords);
    }

    public static void main(String[] args) {
        demonstrateCreation();
        demonstrateFilter();
        demonstrateMap();
        demonstrateReduce();
        demonstrateCollect();
        demonstrateSortingAndDistinct();
        demonstrateMatching();
        demonstrateFlatMap();

        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  QUICK REFERENCE                         ║");
        System.out.println("╚══════════════════════════════════════════╝");
        System.out.println("  filter()       → keep elements matching predicate");
        System.out.println("  map()          → transform each element");
        System.out.println("  flatMap()      → flatten nested streams");
        System.out.println("  distinct()     → remove duplicates");
        System.out.println("  sorted()       → sort elements");
        System.out.println("  limit(n)       → take first n");
        System.out.println("  skip(n)        → skip first n");
        System.out.println("  reduce()       → aggregate to one value");
        System.out.println("  collect()      → gather into collection");
        System.out.println("  count()        → count elements");
        System.out.println("  forEach()      → iterate elements");
        System.out.println("  findFirst()    → first element (Optional)");
        System.out.println("  anyMatch()     → any element matches predicate?");
        System.out.println("  allMatch()     → all elements match?");
        System.out.println("  noneMatch()    → no element matches?");
        System.out.println("  groupingBy()   → group into Map<K, List<T>>");
        System.out.println("  partitioningBy()→ split into true/false groups");
    }
}
