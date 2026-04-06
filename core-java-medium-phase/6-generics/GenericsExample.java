/**
 * ============================================================
 * TOPIC 6: GENERICS
 * ============================================================
 *
 * Generics allow classes and methods to work with any data type
 * while providing COMPILE-TIME TYPE SAFETY.
 *
 * Type Parameters (by convention):
 *   T → Type           E → Element       K → Key
 *   V → Value          N → Number        R → Result
 *
 * Without generics: raw types, runtime ClassCastException risk
 * With generics:    compile-time type check, no casting needed
 */

import java.util.*;
import java.util.function.*;

// ─────────────────────────────────────────────
// 1. GENERIC CLASS
// ─────────────────────────────────────────────

/**
 * Generic Box — stores any type T
 * Usage: Box<String>, Box<Integer>, Box<Employee>
 */
class Box<T> {
    private T value;

    public Box(T value) {
        this.value = value;
    }

    public T     getValue()       { return value; }
    public void  setValue(T val)  { this.value = val; }
    public String getType()       { return value.getClass().getSimpleName(); }

    @Override
    public String toString() {
        return "Box<" + getType() + ">[" + value + "]";
    }
}

/**
 * Generic Pair — stores two different types
 * Usage: Pair<String, Integer>, Pair<String, Double>
 */
class Pair<K, V> {
    private K key;
    private V value;

    public Pair(K key, V value) {
        this.key   = key;
        this.value = value;
    }

    public K getKey()   { return key; }
    public V getValue() { return value; }

    @Override
    public String toString() {
        return "(" + key + ", " + value + ")";
    }
}

/**
 * Generic Stack implementation
 */
class GenericStack<T> {
    private List<T> stack = new ArrayList<>();

    public void push(T item) {
        stack.add(item);
        System.out.println("  Pushed: " + item);
    }

    public T pop() {
        if (isEmpty()) throw new EmptyStackException();
        T item = stack.remove(stack.size() - 1);
        System.out.println("  Popped: " + item);
        return item;
    }

    public T peek() {
        if (isEmpty()) throw new EmptyStackException();
        return stack.get(stack.size() - 1);
    }

    public boolean isEmpty() { return stack.isEmpty(); }
    public int     size()    { return stack.size(); }

    @Override
    public String toString() { return "Stack" + stack; }
}

// ─────────────────────────────────────────────
// 2. GENERIC METHODS
// ─────────────────────────────────────────────
class GenericUtils {

    // Generic method — swap two elements in an array
    public static <T> void swap(T[] arr, int i, int j) {
        T temp  = arr[i];
        arr[i]  = arr[j];
        arr[j]  = temp;
    }

    // Generic method — find maximum from list
    public static <T extends Comparable<T>> T findMax(List<T> list) {
        if (list.isEmpty()) throw new IllegalArgumentException("List is empty");
        T max = list.get(0);
        for (T item : list) {
            if (item.compareTo(max) > 0) max = item;
        }
        return max;
    }

    // Generic method — find minimum
    public static <T extends Comparable<T>> T findMin(List<T> list) {
        if (list.isEmpty()) throw new IllegalArgumentException("List is empty");
        T min = list.get(0);
        for (T item : list) {
            if (item.compareTo(min) < 0) min = item;
        }
        return min;
    }

    // Generic method — print array
    public static <T> void printArray(T[] arr) {
        System.out.print("  [");
        for (int i = 0; i < arr.length; i++) {
            System.out.print(arr[i]);
            if (i < arr.length - 1) System.out.print(", ");
        }
        System.out.println("]");
    }

    // Generic method — filter list by predicate
    public static <T> List<T> filter(List<T> list, Predicate<T> predicate) {
        List<T> result = new ArrayList<>();
        for (T item : list) {
            if (predicate.test(item)) result.add(item);
        }
        return result;
    }

    // Generic method — transform list (map)
    public static <T, R> List<R> transform(List<T> list, Function<T, R> mapper) {
        List<R> result = new ArrayList<>();
        for (T item : list) result.add(mapper.apply(item));
        return result;
    }
}

// ─────────────────────────────────────────────
// 3. BOUNDED TYPES
// ─────────────────────────────────────────────

/**
 * Number box — only accepts Number types (Integer, Double, Float, etc.)
 * Upper Bound: <T extends Number>
 */
class NumberBox<T extends Number> {
    private T value;

    public NumberBox(T value) { this.value = value; }

    public T      getValue()     { return value; }
    public double doubleValue()  { return value.doubleValue(); }  // works for all Number types
    public int    intValue()     { return value.intValue(); }

    public boolean isGreaterThan(NumberBox<? extends Number> other) {
        return this.doubleValue() > other.doubleValue();
    }

    @Override
    public String toString() {
        return "NumberBox[" + value + " (" + value.getClass().getSimpleName() + ")]";
    }
}

/**
 * Generic Repository — type-safe container with CRUD operations
 */
class Repository<T> {
    private Map<Integer, T> store = new HashMap<>();
    private int nextId = 1;

    public int save(T entity) {
        store.put(nextId, entity);
        System.out.println("  Saved with ID " + nextId + ": " + entity);
        return nextId++;
    }

    public T findById(int id) {
        return store.get(id);
    }

    public List<T> findAll() {
        return new ArrayList<>(store.values());
    }

    public boolean deleteById(int id) {
        return store.remove(id) != null;
    }

    public int count() { return store.size(); }
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
public class GenericsExample {

    public static void main(String[] args) {

        // ── 1. Generic Class — Box ───────────────────────────────
        System.out.println("╔══════════════════════════════════════╗");
        System.out.println("║  1. GENERIC CLASS — Box<T>           ║");
        System.out.println("╚══════════════════════════════════════╝");

        Box<String>  strBox = new Box<>("Hello, Generics!");
        Box<Integer> intBox = new Box<>(42);
        Box<Double>  dblBox = new Box<>(3.14);

        System.out.println("  " + strBox);
        System.out.println("  " + intBox);
        System.out.println("  " + dblBox);

        strBox.setValue("Updated Value");
        System.out.println("  After update: " + strBox);

        // ── 2. Generic Pair ──────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  2. GENERIC PAIR<K, V>               ║");
        System.out.println("╚══════════════════════════════════════╝");

        Pair<String, Integer> nameAge   = new Pair<>("Ravi", 25);
        Pair<String, Double>  nameScore = new Pair<>("Priya", 9.2);
        Pair<String, String>  cityState = new Pair<>("Mumbai", "Maharashtra");

        System.out.println("  " + nameAge   + " → " + nameAge.getKey()   + " is " + nameAge.getValue()   + " years old");
        System.out.println("  " + nameScore + " → GPA of " + nameScore.getKey() + " is " + nameScore.getValue());
        System.out.println("  " + cityState + " → " + cityState.getKey() + " is in " + cityState.getValue());

        // ── 3. Generic Stack ─────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  3. GENERIC STACK<T>                 ║");
        System.out.println("╚══════════════════════════════════════╝");

        GenericStack<String> callStack = new GenericStack<>();
        callStack.push("main()");
        callStack.push("processData()");
        callStack.push("validateInput()");
        System.out.println("  Stack: " + callStack);
        System.out.println("  Peek: " + callStack.peek());
        callStack.pop();
        callStack.pop();
        System.out.println("  Stack after pops: " + callStack);

        // ── 4. Generic Methods ───────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  4. GENERIC METHODS                  ║");
        System.out.println("╚══════════════════════════════════════╝");

        Integer[] intArr = {3, 1, 4, 1, 5, 9, 2, 6};
        String[]  strArr = {"Banana", "Apple", "Mango", "Cherry"};

        System.out.print("  Integer array: "); GenericUtils.printArray(intArr);
        GenericUtils.swap(intArr, 0, 4);
        System.out.print("  After swap(0,4): "); GenericUtils.printArray(intArr);

        System.out.print("  String array: "); GenericUtils.printArray(strArr);
        GenericUtils.swap(strArr, 1, 3);
        System.out.print("  After swap(1,3): "); GenericUtils.printArray(strArr);

        List<Integer> numbers = Arrays.asList(10, 3, 7, 1, 15, 8);
        List<String>  names   = Arrays.asList("Kiran", "Asha", "Ravi", "Priya");

        System.out.println("  Max of " + numbers + ": " + GenericUtils.findMax(numbers));
        System.out.println("  Min of " + numbers + ": " + GenericUtils.findMin(numbers));
        System.out.println("  Max of " + names   + ": " + GenericUtils.findMax(names));

        // Generic filter & transform
        List<Integer> evens      = GenericUtils.filter(numbers, n -> n % 2 == 0);
        List<String>  doubled    = GenericUtils.transform(numbers, n -> n + "x2=" + (n * 2));
        System.out.println("  Even numbers: " + evens);
        System.out.println("  Doubled: " + doubled);

        // ── 5. Bounded Types ─────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  5. BOUNDED TYPES <T extends Number> ║");
        System.out.println("╚══════════════════════════════════════╝");

        NumberBox<Integer> intNum  = new NumberBox<>(100);
        NumberBox<Double>  dblNum  = new NumberBox<>(99.9);
        NumberBox<Float>   fltNum  = new NumberBox<>(50.5f);

        System.out.println("  " + intNum);
        System.out.println("  " + dblNum);
        System.out.println("  " + fltNum);
        System.out.println("  intNum > dblNum? " + intNum.isGreaterThan(dblNum));
        System.out.println("  intNum > fltNum? " + intNum.isGreaterThan(fltNum));

        // ── 6. Generic Repository ────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  6. GENERIC REPOSITORY               ║");
        System.out.println("╚══════════════════════════════════════╝");

        Repository<String> userRepo = new Repository<>();
        int id1 = userRepo.save("Ravi Kumar");
        int id2 = userRepo.save("Priya Sharma");
        int id3 = userRepo.save("Kiran Patel");

        System.out.println("  Find ID " + id1 + ": " + userRepo.findById(id1));
        System.out.println("  All users: " + userRepo.findAll());
        userRepo.deleteById(id2);
        System.out.println("  After delete ID " + id2 + ": " + userRepo.findAll());
        System.out.println("  Total count: " + userRepo.count());

        // ── Summary ───────────────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════╗");
        System.out.println("║  SUMMARY                             ║");
        System.out.println("╚══════════════════════════════════════╝");
        System.out.println("  Box<T>            → generic class, any type");
        System.out.println("  Pair<K,V>         → two type parameters");
        System.out.println("  <T> void method() → generic method");
        System.out.println("  <T extends X>     → upper bound (T must be X or subclass)");
        System.out.println("  List<String>      → type-safe, no casting needed");
        System.out.println("  Benefits: type safety, reusability, no ClassCastException");
    }
}
