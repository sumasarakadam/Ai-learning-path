# Multithreading

## Thread Lifecycle

```
NEW → RUNNABLE → RUNNING → BLOCKED/WAITING → TERMINATED
```

## Two Ways to Create a Thread

```java
// 1. Extend Thread class
class MyThread extends Thread {
    @Override
    public void run() { System.out.println("Thread running"); }
}
new MyThread().start();

// 2. Implement Runnable (PREFERRED — can still extend another class)
class MyTask implements Runnable {
    @Override
    public void run() { System.out.println("Task running"); }
}
new Thread(new MyTask()).start();

// Lambda Runnable (Java 8+)
new Thread(() -> System.out.println("Lambda task")).start();
```

## Key Methods

| Method          | Description                                   |
|-----------------|-----------------------------------------------|
| `start()`       | Creates new thread, calls `run()`             |
| `run()`         | Task code (DON'T call directly — use start()) |
| `sleep(ms)`     | Pause thread for ms milliseconds              |
| `join()`        | Wait for a thread to finish                   |
| `yield()`       | Hint: give CPU to other threads               |
| `getName()`     | Get thread name                               |
| `getPriority()` | 1 (MIN) to 10 (MAX), default is 5            |

## Synchronization (prevent race conditions)

```java
class BankAccount {
    private double balance;

    // synchronized → only one thread enters at a time
    public synchronized void withdraw(double amount) {
        if (balance >= amount) {
            balance -= amount;
        }
    }
}
```

## wait() / notify() (Thread Communication)

```java
synchronized void produce(int val) {
    while (hasData) wait();     // release lock, wait
    this.value = val;
    hasData = true;
    notify();                   // wake up consumer
}

synchronized int consume() {
    while (!hasData) wait();    // wait for data
    hasData = false;
    notify();                   // wake up producer
    return value;
}
```

## File
- `MultithreadingExample.java` — Thread class, Runnable, lambda thread, synchronization, ATM concurrent withdrawals, Producer-Consumer with wait/notify
