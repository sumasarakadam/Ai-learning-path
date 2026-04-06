# Generics

## What & Why

Generics = write code that works with **any type** while ensuring **compile-time type safety**.

```java
// Without generics — unsafe, needs casting
List list = new ArrayList();
list.add("Hello");
String s = (String) list.get(0);  // manual cast, risky

// With generics — type-safe, no casting
List<String> list = new ArrayList<>();
list.add("Hello");
String s = list.get(0);  // no cast needed
```

## Type Parameters (Conventions)

| Letter | Meaning  | Example               |
|--------|----------|-----------------------|
| T      | Type     | `Box<T>`              |
| E      | Element  | `List<E>`             |
| K, V   | Key, Value | `Map<K, V>`         |
| N      | Number   | `<N extends Number>`  |
| R      | Return   | `Function<T, R>`      |

## Generic Class

```java
class Box<T> {
    private T value;
    public Box(T value) { this.value = value; }
    public T getValue() { return value; }
}
Box<String> strBox = new Box<>("Hello");
Box<Integer> intBox = new Box<>(42);
```

## Generic Method

```java
public static <T> void swap(T[] arr, int i, int j) {
    T temp = arr[i]; arr[i] = arr[j]; arr[j] = temp;
}

public static <T extends Comparable<T>> T findMax(List<T> list) { ... }
```

## Bounded Types

```java
// Upper bound — T must be Number or subclass
class NumberBox<T extends Number> { ... }
NumberBox<Integer> ok  = new NumberBox<>(10);   // ✔
// NumberBox<String> bad = new NumberBox<>("x");  // ✗ compile error
```

## File
- `GenericsExample.java` — Box, Pair, Stack, GenericUtils (swap, findMax, filter, transform), NumberBox, Repository
