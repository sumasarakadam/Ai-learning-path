# Stream API (Java 8)

## Stream Pipeline

```
Source → [Intermediate ops (lazy)] → Terminal op (eager, triggers processing)
```

```java
List<String> result = employees.stream()          // source
    .filter(e -> e.getSalary() > 70000)           // intermediate
    .map(Employee::getName)                        // intermediate
    .sorted()                                      // intermediate
    .collect(Collectors.toList());                 // terminal → triggers all
```

## Intermediate Operations (return Stream)

| Operation          | Purpose                             |
|--------------------|-------------------------------------|
| `filter(pred)`     | Keep elements matching predicate    |
| `map(func)`        | Transform each element              |
| `flatMap(func)`    | Flatten nested streams              |
| `distinct()`       | Remove duplicates                   |
| `sorted()`         | Natural sort                        |
| `sorted(comp)`     | Custom sort                         |
| `limit(n)`         | Take first n elements               |
| `skip(n)`          | Skip first n elements               |
| `peek(consumer)`   | Inspect without changing (debug)    |

## Terminal Operations (trigger pipeline)

| Operation          | Returns        | Purpose                         |
|--------------------|----------------|---------------------------------|
| `forEach(consumer)`| void           | Iterate all elements            |
| `collect(coll)`    | Collection/Map | Gather results                  |
| `count()`          | long           | Count elements                  |
| `findFirst()`      | Optional<T>    | First matching element          |
| `reduce(op)`       | Optional<T>    | Aggregate to single value       |
| `min(comp)`        | Optional<T>    | Minimum element                 |
| `max(comp)`        | Optional<T>    | Maximum element                 |
| `anyMatch(pred)`   | boolean        | Any element matches?            |
| `allMatch(pred)`   | boolean        | All elements match?             |
| `noneMatch(pred)`  | boolean        | No element matches?             |
| `toArray()`        | Object[]       | Convert to array                |

## Common Collectors

```java
// Collect to types
.collect(Collectors.toList())
.collect(Collectors.toSet())
.collect(Collectors.toMap(Employee::getName, Employee::getSalary))

// Join strings
.collect(Collectors.joining(", ", "[", "]"))

// Group by field
.collect(Collectors.groupingBy(Employee::getDepartment))

// Count per group
.collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()))

// Average per group
.collect(Collectors.groupingBy(Employee::getDepartment,
         Collectors.averagingDouble(Employee::getSalary)))

// Split into true/false groups
.collect(Collectors.partitioningBy(e -> e.getSalary() >= 70000))
```

## Key Points
- Streams are **lazy** — no computation until terminal operation
- Streams are **single-use** — cannot be reused after terminal op
- Use `parallelStream()` for parallel processing of large datasets
- `Optional<T>` wraps nullable result — use `.orElse()`, `.ifPresent()`

## File
- `StreamAPIExample.java` — stream creation, filter, map, flatMap, reduce, collect, groupingBy, partitioningBy, sorting, matching
