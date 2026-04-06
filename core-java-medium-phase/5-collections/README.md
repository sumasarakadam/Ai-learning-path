# Java Collections Framework

## When to Use What

| Collection    | Order        | Duplicates | Null | Use When                             |
|---------------|--------------|:----------:|:----:|--------------------------------------|
| `ArrayList`   | Insertion    |     ✔      |  ✔   | Fast read, index access              |
| `LinkedList`  | Insertion    |     ✔      |  ✔   | Fast add/remove at ends, queue       |
| `Vector`      | Insertion    |     ✔      |  ✔   | Thread-safe list                     |
| `HashSet`     | None         |     ✗      |  ✔   | Fast lookup, unique elements         |
| `LinkedHashSet`| Insertion   |     ✗      |  ✔   | Unique + preserve order              |
| `TreeSet`     | Sorted       |     ✗      |  ✗   | Sorted unique elements               |
| `HashMap`     | None         |     ✗      |  ✔   | Fast key-value lookup                |
| `LinkedHashMap`| Insertion   |     ✗      |  ✔   | Ordered key-value                    |
| `TreeMap`     | Sorted by key|     ✗      |  ✗   | Sorted key-value pairs               |

## Quick Syntax

```java
// List
List<String> list = new ArrayList<>();
list.add("Java"); list.get(0); list.remove(0); list.size();

// Set
Set<Integer> set = new HashSet<>();
set.add(1); set.contains(1); set.remove(1);

// Map
Map<String, Integer> map = new HashMap<>();
map.put("Java", 1); map.get("Java"); map.containsKey("Java");
map.entrySet().forEach(e -> System.out.println(e.getKey() + "=" + e.getValue()));
```

## Comparable vs Comparator

```java
// Comparable — natural order defined inside class
class Employee implements Comparable<Employee> {
    public int compareTo(Employee other) {
        return Integer.compare(this.salary, other.salary);
    }
}

// Comparator — custom order defined externally
employees.sort(Comparator.comparing(e -> e.name));
employees.sort(Comparator.comparingInt((Employee e) -> e.salary).reversed());
```

## Iterator
```java
Iterator<String> it = list.iterator();
while (it.hasNext()) {
    String s = it.next();
    if (s.equals("remove-me")) it.remove();  // safe removal during iteration
}
```

## File
- `CollectionsExample.java` — ArrayList, LinkedList, Vector, HashSet, LinkedHashSet, TreeSet, HashMap, LinkedHashMap, TreeMap, Comparable, Comparator
