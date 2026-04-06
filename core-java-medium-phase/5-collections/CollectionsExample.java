/**
 * ============================================================
 * TOPIC 5: JAVA COLLECTIONS FRAMEWORK
 * ============================================================
 *
 * Collections Framework Hierarchy:
 *   Collection (Interface)
 *   ├── List (ordered, allows duplicates)
 *   │   ├── ArrayList   → dynamic array, fast random access O(1)
 *   │   ├── LinkedList  → doubly linked list, fast insert/delete O(1)
 *   │   └── Vector      → synchronized ArrayList (thread-safe)
 *   ├── Set  (no duplicates)
 *   │   ├── HashSet        → no order, O(1) add/remove/contains
 *   │   ├── LinkedHashSet  → insertion order preserved
 *   │   └── TreeSet        → sorted order, O(log n) operations
 *   └── Map (key-value pairs, keys unique)
 *       ├── HashMap        → no order, O(1) operations
 *       ├── LinkedHashMap  → insertion order preserved
 *       └── TreeMap        → sorted by key, O(log n) operations
 */

import java.util.*;
import java.util.stream.*;

public class CollectionsExample {

    // ─────────────────────────────────────────────
    // 1. LIST — ArrayList, LinkedList, Vector
    // ─────────────────────────────────────────────
    static void demonstrateList() {
        System.out.println("╔══════════════════════════════════════╗");
        System.out.println("║  1. LIST INTERFACE                   ║");
        System.out.println("╚══════════════════════════════════════╝");

        // ── ArrayList ──
        System.out.println("\n  ▶ ArrayList (dynamic array, O(1) access):");
        List<String> arrayList = new ArrayList<>();
        arrayList.add("Java");
        arrayList.add("Python");
        arrayList.add("C++");
        arrayList.add("JavaScript");
        arrayList.add("Java");               // duplicates allowed
        arrayList.add(1, "Kotlin");          // insert at index

        System.out.println("    List: " + arrayList);
        System.out.println("    Get index 2: " + arrayList.get(2));
        System.out.println("    Size: " + arrayList.size());
        System.out.println("    Contains Java: " + arrayList.contains("Java"));

        arrayList.remove("C++");             // remove by value
        arrayList.remove(0);                  // remove by index
        System.out.println("    After removals: " + arrayList);

        Collections.sort(arrayList);
        System.out.println("    Sorted: " + arrayList);

        // ── LinkedList ──
        System.out.println("\n  ▶ LinkedList (doubly-linked, O(1) insert/delete at ends):");
        LinkedList<Integer> linkedList = new LinkedList<>();
        linkedList.add(10);
        linkedList.add(20);
        linkedList.add(30);
        linkedList.addFirst(5);              // add at front
        linkedList.addLast(40);             // add at end

        System.out.println("    LinkedList: " + linkedList);
        System.out.println("    First: " + linkedList.getFirst());
        System.out.println("    Last:  " + linkedList.getLast());
        linkedList.removeFirst();
        System.out.println("    After removeFirst: " + linkedList);

        // Queue operations
        linkedList.offer(50);                // enqueue
        System.out.println("    Poll (dequeue): " + linkedList.poll());
        System.out.println("    Peek (front):   " + linkedList.peek());

        // ── Vector ──
        System.out.println("\n  ▶ Vector (synchronized, thread-safe ArrayList):");
        Vector<String> vector = new Vector<>();
        vector.add("Thread1");
        vector.add("Thread2");
        vector.add("Thread3");
        System.out.println("    Vector: " + vector);
        System.out.println("    Capacity: " + vector.capacity());

        // ── Iterator ──
        System.out.println("\n  ▶ Iterator over ArrayList:");
        Iterator<String> it = arrayList.iterator();
        while (it.hasNext()) {
            System.out.print("    " + it.next() + " ");
        }
        System.out.println();
    }

    // ─────────────────────────────────────────────
    // 2. SET — HashSet, LinkedHashSet, TreeSet
    // ─────────────────────────────────────────────
    static void demonstrateSet() {
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  2. SET INTERFACE                    ║");
        System.out.println("╚══════════════════════════════════════╝");

        int[] nums = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3};

        // ── HashSet ──
        Set<Integer> hashSet = new HashSet<>();
        for (int n : nums) hashSet.add(n);
        System.out.println("\n  ▶ HashSet (no order, no duplicates):");
        System.out.println("    Input : " + Arrays.toString(nums));
        System.out.println("    Result: " + hashSet);
        System.out.println("    Contains 5: " + hashSet.contains(5));
        System.out.println("    Size (unique): " + hashSet.size());

        // ── LinkedHashSet ──
        Set<Integer> linkedHashSet = new LinkedHashSet<>();
        for (int n : nums) linkedHashSet.add(n);
        System.out.println("\n  ▶ LinkedHashSet (insertion order preserved):");
        System.out.println("    Result: " + linkedHashSet);

        // ── TreeSet ──
        Set<Integer> treeSet = new TreeSet<>();
        for (int n : nums) treeSet.add(n);
        System.out.println("\n  ▶ TreeSet (sorted, no duplicates):");
        System.out.println("    Result: " + treeSet);

        TreeSet<Integer> ts = (TreeSet<Integer>) treeSet;
        System.out.println("    First: " + ts.first() + " | Last: " + ts.last());
        System.out.println("    HeadSet(<5): " + ts.headSet(5));
        System.out.println("    TailSet(>=5): " + ts.tailSet(5));

        // Set operations
        System.out.println("\n  ▶ Set Operations:");
        Set<String> setA = new HashSet<>(Arrays.asList("A","B","C","D"));
        Set<String> setB = new HashSet<>(Arrays.asList("C","D","E","F"));

        Set<String> union = new HashSet<>(setA);
        union.addAll(setB);

        Set<String> intersection = new HashSet<>(setA);
        intersection.retainAll(setB);

        Set<String> difference = new HashSet<>(setA);
        difference.removeAll(setB);

        System.out.println("    A=" + setA + " B=" + setB);
        System.out.println("    Union:        " + union);
        System.out.println("    Intersection: " + intersection);
        System.out.println("    Difference:   " + difference);
    }

    // ─────────────────────────────────────────────
    // 3. MAP — HashMap, LinkedHashMap, TreeMap
    // ─────────────────────────────────────────────
    static void demonstrateMap() {
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  3. MAP INTERFACE                    ║");
        System.out.println("╚══════════════════════════════════════╝");

        // ── HashMap ──
        System.out.println("\n  ▶ HashMap (key-value, no order, O(1)):");
        Map<String, Integer> studentScores = new HashMap<>();
        studentScores.put("Ravi",   85);
        studentScores.put("Priya",  92);
        studentScores.put("Kiran",  78);
        studentScores.put("Asha",   95);
        studentScores.put("Ravi",   90);  // duplicate key → overwrites!

        System.out.println("    Scores: " + studentScores);
        System.out.println("    Ravi's score: " + studentScores.get("Ravi"));
        System.out.println("    Contains 'Asha': " + studentScores.containsKey("Asha"));
        System.out.println("    Keys: " + studentScores.keySet());
        System.out.println("    Values: " + studentScores.values());

        studentScores.putIfAbsent("Zara", 88);  // only if key doesn't exist
        studentScores.getOrDefault("Unknown", 0);

        System.out.println("    After putIfAbsent: " + studentScores);

        // Iterate over entries
        System.out.println("    Iterating entries:");
        for (Map.Entry<String, Integer> entry : studentScores.entrySet()) {
            System.out.println("      " + entry.getKey() + " → " + entry.getValue());
        }

        // ── LinkedHashMap ──
        System.out.println("\n  ▶ LinkedHashMap (insertion order preserved):");
        Map<String, String> capitals = new LinkedHashMap<>();
        capitals.put("India", "New Delhi");
        capitals.put("USA",   "Washington D.C.");
        capitals.put("UK",    "London");
        capitals.put("Japan", "Tokyo");
        System.out.println("    Capitals: " + capitals);

        // ── TreeMap ──
        System.out.println("\n  ▶ TreeMap (sorted by key, O(log n)):");
        Map<String, Integer> treeMap = new TreeMap<>(studentScores);
        System.out.println("    Sorted by name: " + treeMap);

        TreeMap<String, Integer> tm = new TreeMap<>(studentScores);
        System.out.println("    First key: " + tm.firstKey() + " | Last key: " + tm.lastKey());

        // Word frequency count using HashMap
        System.out.println("\n  ▶ Word Frequency Counter:");
        String sentence = "java is great java is powerful java rocks";
        Map<String, Integer> freq = new HashMap<>();
        for (String word : sentence.split(" ")) {
            freq.merge(word, 1, Integer::sum);
        }
        System.out.println("    Text: \"" + sentence + "\"");
        new TreeMap<>(freq).forEach((k, v) -> System.out.println("    '" + k + "' → " + v));
    }

    // ─────────────────────────────────────────────
    // 4. COMPARABLE vs COMPARATOR
    // ─────────────────────────────────────────────
    static void demonstrateSorting() {
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  4. COMPARABLE vs COMPARATOR         ║");
        System.out.println("╚══════════════════════════════════════╝");

        class Employee implements Comparable<Employee> {
            String name;
            int    salary;
            int    age;

            Employee(String name, int salary, int age) {
                this.name   = name;
                this.salary = salary;
                this.age    = age;
            }

            // Natural order = by salary (Comparable)
            @Override
            public int compareTo(Employee other) {
                return Integer.compare(this.salary, other.salary);
            }

            @Override
            public String toString() {
                return name + "(₹" + salary + ", age=" + age + ")";
            }
        }

        List<Employee> employees = new ArrayList<>(Arrays.asList(
            new Employee("Ravi",  75000, 30),
            new Employee("Priya", 85000, 25),
            new Employee("Kiran", 65000, 35),
            new Employee("Asha",  90000, 28)
        ));

        // Comparable — natural ordering
        Collections.sort(employees);
        System.out.println("  Natural order (by salary): " + employees);

        // Comparator — custom ordering
        employees.sort(Comparator.comparing(e -> e.name));
        System.out.println("  By name (Comparator):      " + employees);

        employees.sort(Comparator.comparingInt((Employee e) -> e.age).reversed());
        System.out.println("  By age descending:         " + employees);

        // Method reference comparator
        employees.sort(Comparator.comparingInt((Employee e) -> e.salary)
                                  .thenComparing(e -> e.name));
        System.out.println("  By salary then name:       " + employees);
    }

    public static void main(String[] args) {
        demonstrateList();
        demonstrateSet();
        demonstrateMap();
        demonstrateSorting();

        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  QUICK REFERENCE                     ║");
        System.out.println("╚══════════════════════════════════════╝");
        System.out.println("  ArrayList     → fast read, allow duplicates, ordered");
        System.out.println("  LinkedList    → fast insert/delete, queue/deque");
        System.out.println("  HashSet       → fast lookups, no duplicates, no order");
        System.out.println("  LinkedHashSet → insertion-ordered set");
        System.out.println("  TreeSet       → sorted set");
        System.out.println("  HashMap       → fast key-value, no order");
        System.out.println("  LinkedHashMap → insertion-ordered map");
        System.out.println("  TreeMap       → sorted by key map");
        System.out.println("  Comparable    → define natural order in class");
        System.out.println("  Comparator    → define custom order externally");
    }
}
