# Exception Handling (Advanced)

## Exception Hierarchy

```
Throwable
├── Error               ← JVM-level (OutOfMemoryError) — don't catch
└── Exception
    ├── Checked         ← Compile-time (IOException, SQLException)
    └── RuntimeException (Unchecked — NullPointerException, ArithmeticException)
```

## Keywords

| Keyword   | Purpose                                         |
|-----------|-------------------------------------------------|
| `try`     | Wraps code that may throw exception             |
| `catch`   | Handles specific exception type                 |
| `finally` | Always executes (cleanup: close DB, file, etc.) |
| `throw`   | Manually throw an exception                     |
| `throws`  | Declare exceptions a method may propagate       |

## Checked vs Unchecked

| Checked                        | Unchecked (RuntimeException)       |
|--------------------------------|------------------------------------|
| Must handle or declare         | Optional to handle                 |
| IOException, SQLException      | NullPointerException, ArithmeticException |
| Compile-time checking          | Runtime detection                  |

## Custom Exception

```java
// Checked
class InsufficientFundsException extends Exception {
    public InsufficientFundsException(String msg) { super(msg); }
}

// Unchecked
class InvalidAgeException extends RuntimeException {
    public InvalidAgeException(int age) { super("Invalid age: " + age); }
}
```

## Best Practices
- Catch most specific exception FIRST, general last
- Always close resources in `finally` or use try-with-resources
- Don't swallow exceptions silently (`catch (Exception e) {}` is bad)
- Create custom exceptions for domain-specific errors

## File
- `ExceptionHandlingExample.java` — custom exceptions, multiple catch, nested try-catch, file errors, bank withdrawals
