# Lambda Expressions (Java 8)

## What is a Lambda?

An anonymous function — no name, can be passed as argument or stored in a variable.

```
(parameters) -> expression
(parameters) -> { statements; }
```

## Functional Interface

An interface with exactly **ONE abstract method**. Lambdas implement these.

```java
@FunctionalInterface
interface MathOperation {
    double operate(double a, double b);
}

// Implementation via lambda
MathOperation add      = (a, b) -> a + b;
MathOperation multiply = (a, b) -> a * b;
System.out.println(add.operate(10, 5));  // 15.0
```

## Built-in Functional Interfaces

| Interface            | Method          | In → Out      | Example                          |
|----------------------|-----------------|---------------|----------------------------------|
| `Predicate<T>`       | `test(T)`       | T → boolean   | `n -> n > 0`                    |
| `Function<T,R>`      | `apply(T)`      | T → R         | `s -> s.length()`               |
| `Consumer<T>`        | `accept(T)`     | T → void      | `System.out::println`           |
| `Supplier<T>`        | `get()`         | () → T        | `() -> new ArrayList<>()`       |
| `BiFunction<T,U,R>`  | `apply(T,U)`    | T,U → R       | `(a,b) -> a + b`                |
| `UnaryOperator<T>`   | `apply(T)`      | T → T         | `n -> n * 2`                    |
| `BinaryOperator<T>`  | `apply(T,T)`    | T,T → T       | `(a,b) -> a + b`                |

## Method References (shorthand lambdas)

| Type                        | Lambda                               | Method Reference         |
|-----------------------------|--------------------------------------|--------------------------|
| Static method               | `s -> Integer.parseInt(s)`           | `Integer::parseInt`      |
| Instance method (object)    | `s -> System.out.println(s)`         | `System.out::println`    |
| Instance method (any object)| `s -> s.toUpperCase()`               | `String::toUpperCase`    |
| Constructor                 | `() -> new ArrayList<>()`            | `ArrayList::new`         |

## Predicate Composition

```java
Predicate<Integer> isEven    = n -> n % 2 == 0;
Predicate<Integer> isSmall   = n -> n < 10;
Predicate<Integer> smallEven = isEven.and(isSmall);  // AND
Predicate<Integer> either    = isEven.or(isSmall);   // OR
Predicate<Integer> notEven   = isEven.negate();      // NOT
```

## File
- `LambdaExpressionsExample.java` — MathOperation, all built-in interfaces, Employee filtering/sorting, custom Validator, method references
