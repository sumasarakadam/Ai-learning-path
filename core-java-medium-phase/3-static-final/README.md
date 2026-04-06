# Static & Final Keywords

## static keyword

| Usage          | Description                            | Example                        |
|----------------|----------------------------------------|--------------------------------|
| Static variable| One copy shared by ALL instances       | `static int count = 0;`        |
| Static method  | Belongs to class, no object needed     | `ClassName.method()`           |
| Static block   | Runs ONCE when class loads             | `static { ... }`               |

```java
class Counter {
    static int count = 0;   // shared variable

    static {
        System.out.println("Class loaded");  // runs once
    }

    Counter() { count++; }

    static int getCount() { return count; }  // no object needed
}
// Usage:
Counter c1 = new Counter();
Counter.getCount();  // → 1
```

## final keyword

| Usage         | Description                    | Example                     |
|---------------|--------------------------------|-----------------------------|
| final variable| Value cannot change (constant) | `final int MAX = 100;`     |
| final method  | Cannot be overridden           | `public final void process()`|
| final class   | Cannot be extended             | `final class String`        |

```java
public static final double PI = 3.14159;  // constant

public final void process() { ... }  // no override allowed

final class ImmutableClass { ... }  // no extension allowed
```

## Key Points
- `static` → class-level, not per-instance
- `final` → prevents change/override/extension
- `static final` → constant (e.g., `Math.PI`, `Integer.MAX_VALUE`)

## File
- `StaticAndFinalExample.java` — Counter with static block, BankAccount auto-ID, MathConstants, ImmutableConfig
