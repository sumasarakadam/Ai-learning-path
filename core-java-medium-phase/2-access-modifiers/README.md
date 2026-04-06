# Access Modifiers & Encapsulation

## Concept Summary

Encapsulation = **Data (fields) + Methods** wrapped in a class, with **restricted access** to internal state.

## Access Modifier Visibility Table

| Modifier    | Same Class | Same Package | Subclass | Other Package |
|-------------|:----------:|:------------:|:--------:|:-------------:|
| `public`    |     ✔      |      ✔       |    ✔     |       ✔       |
| `protected` |     ✔      |      ✔       |    ✔     |       ✗       |
| `default`   |     ✔      |      ✔       |    ✗     |       ✗       |
| `private`   |     ✔      |      ✗       |    ✗     |       ✗       |

## Key Concepts

### Encapsulation
- Declare fields `private` → prevent direct external access
- Provide `public` getters (read) and setters (write with validation)
- Benefits: data integrity, security, controlled access

### Data Hiding
```java
class Student {
    private double gpa;  // hidden from outside

    public void setGpa(double gpa) {
        if (gpa >= 0 && gpa <= 10) this.gpa = gpa;  // validated
    }
    public double getGpa() { return gpa; }
}
```

### protected in Inheritance
```java
class Vehicle {
    protected int year;  // accessible in subclasses
}
class Car extends Vehicle {
    void show() { System.out.println(year); }  // ✔ allowed
}
```

## File
- `AccessModifiersExample.java` — BankAccount encapsulation, Vehicle inheritance, Student data hiding
