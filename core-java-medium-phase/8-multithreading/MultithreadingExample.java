/**
 * ============================================================
 * TOPIC 8: MULTITHREADING
 * ============================================================
 *
 * Thread: smallest unit of execution within a process.
 * Multithreading: multiple threads run concurrently → better CPU use.
 *
 * Two ways to create a thread:
 *   1. Extend Thread class
 *   2. Implement Runnable interface (PREFERRED — allows extending another class)
 *
 * Thread lifecycle:
 *   NEW → RUNNABLE → RUNNING → BLOCKED/WAITING → TERMINATED
 *
 * Key methods:
 *   start()   → creates new thread and calls run()
 *   run()     → task to execute in thread
 *   sleep(ms) → pause thread for ms milliseconds
 *   join()    → wait for thread to finish
 *   yield()   → hint scheduler to give CPU to other threads
 *
 * Synchronization: prevents race conditions when threads share data
 *   synchronized keyword → only one thread can enter at a time
 */

// ─────────────────────────────────────────────
// 1. METHOD 1: Extending Thread class
// ─────────────────────────────────────────────
class DownloadTask extends Thread {

    private String fileName;
    private int    durationMs;

    public DownloadTask(String fileName, int durationMs) {
        super("DownloadThread-" + fileName);   // name the thread
        this.fileName   = fileName;
        this.durationMs = durationMs;
    }

    @Override
    public void run() {
        System.out.println("  [" + Thread.currentThread().getName() + "] Starting download: " + fileName);
        try {
            // Simulate download time
            Thread.sleep(durationMs);
        } catch (InterruptedException e) {
            System.out.println("  [" + getName() + "] Download interrupted!");
            Thread.currentThread().interrupt();
            return;
        }
        System.out.println("  [" + Thread.currentThread().getName() + "] ✔ Downloaded: " + fileName);
    }
}

// ─────────────────────────────────────────────
// 2. METHOD 2: Implementing Runnable interface (PREFERRED)
// ─────────────────────────────────────────────
class DataProcessor implements Runnable {

    private String   taskName;
    private int[]    data;
    private int      result;

    public DataProcessor(String taskName, int[] data) {
        this.taskName = taskName;
        this.data     = data;
    }

    @Override
    public void run() {
        System.out.println("  [" + Thread.currentThread().getName() + "] Processing: " + taskName);
        result = 0;
        for (int val : data) {
            result += val;
            try { Thread.sleep(10); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
        System.out.println("  [" + Thread.currentThread().getName() + "] ✔ " + taskName + " result = " + result);
    }

    public int getResult() { return result; }
}

// ─────────────────────────────────────────────
// 3. SYNCHRONIZATION — prevent race conditions
// ─────────────────────────────────────────────
class BankAccount {

    private String accountId;
    private double balance;

    public BankAccount(String id, double balance) {
        this.accountId = id;
        this.balance   = balance;
    }

    // Synchronized method — only one thread at a time
    public synchronized boolean withdraw(double amount, String threadName) {
        System.out.println("  [" + threadName + "] Checking balance: ₹" + balance + " | Withdrawing: ₹" + amount);
        if (balance >= amount) {
            try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            balance -= amount;
            System.out.println("  [" + threadName + "] ✔ Withdrawn ₹" + amount + " | Balance: ₹" + balance);
            return true;
        } else {
            System.out.println("  [" + threadName + "] ✗ Insufficient funds");
            return false;
        }
    }

    public synchronized double getBalance() { return balance; }

    @Override
    public String toString() { return "Account[" + accountId + "] ₹" + balance; }
}

// ATM thread — simulates concurrent withdrawals
class ATMWithdrawal implements Runnable {
    private BankAccount account;
    private double      amount;
    private String      atm;

    public ATMWithdrawal(BankAccount account, double amount, String atm) {
        this.account = account;
        this.amount  = amount;
        this.atm     = atm;
    }

    @Override
    public void run() {
        account.withdraw(amount, atm);
    }
}

// ─────────────────────────────────────────────
// 4. THREAD COMMUNICATION — wait() and notify()
// ─────────────────────────────────────────────
class SharedBuffer {

    private int     value;
    private boolean hasData = false;

    // Producer puts data
    public synchronized void produce(int val) {
        while (hasData) {                      // wait if buffer full
            try { wait(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
        this.value   = val;
        this.hasData = true;
        System.out.println("  [Producer] Produced: " + val);
        notify();                              // wake up consumer
    }

    // Consumer takes data
    public synchronized int consume() {
        while (!hasData) {                     // wait if buffer empty
            try { wait(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
        hasData = false;
        System.out.println("  [Consumer] Consumed: " + value);
        notify();                              // wake up producer
        return value;
    }
}

class Producer implements Runnable {
    private SharedBuffer buffer;
    public Producer(SharedBuffer b) { this.buffer = b; }

    @Override
    public void run() {
        for (int i = 1; i <= 5; i++) {
            buffer.produce(i * 10);
            try { Thread.sleep(100); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }
}

class Consumer implements Runnable {
    private SharedBuffer buffer;
    public Consumer(SharedBuffer b) { this.buffer = b; }

    @Override
    public void run() {
        for (int i = 1; i <= 5; i++) {
            buffer.consume();
            try { Thread.sleep(150); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }
}

// ─────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────
public class MultithreadingExample {

    public static void main(String[] args) throws InterruptedException {

        // ── 1. Thread by extending Thread class ─────────────────
        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║  1. EXTENDING THREAD CLASS               ║");
        System.out.println("╚══════════════════════════════════════════╝");

        DownloadTask t1 = new DownloadTask("video.mp4",    200);
        DownloadTask t2 = new DownloadTask("document.pdf", 100);
        DownloadTask t3 = new DownloadTask("image.png",    150);

        System.out.println("  Thread state before start: " + t1.getState());
        t1.start();
        t2.start();
        t3.start();
        System.out.println("  Thread state after start: " + t1.getState());

        t1.join();  // wait for t1 to finish
        t2.join();
        t3.join();
        System.out.println("  All downloads completed. t1 state: " + t1.getState());

        // ── 2. Thread via Runnable ───────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  2. RUNNABLE INTERFACE (Preferred)       ║");
        System.out.println("╚══════════════════════════════════════════╝");

        DataProcessor p1 = new DataProcessor("Sum-A", new int[]{1,2,3,4,5});
        DataProcessor p2 = new DataProcessor("Sum-B", new int[]{10,20,30});

        Thread thread1 = new Thread(p1, "Worker-1");
        Thread thread2 = new Thread(p2, "Worker-2");

        thread1.start();
        thread2.start();
        thread1.join();
        thread2.join();

        // ── 3. Anonymous Runnable / Lambda ──────────────────────
        System.out.println("\n  ▶ Lambda-based Runnable:");
        Thread lambdaThread = new Thread(() -> {
            System.out.println("  [" + Thread.currentThread().getName() + "] Lambda task running!");
        }, "Lambda-Thread");
        lambdaThread.start();
        lambdaThread.join();

        // ── 4. Synchronization ───────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  3. SYNCHRONIZATION — ATM Withdrawals    ║");
        System.out.println("╚══════════════════════════════════════════╝");

        BankAccount account = new BankAccount("ACC001", 1000);
        System.out.println("  Initial: " + account);

        Thread atm1 = new Thread(new ATMWithdrawal(account, 600, "ATM-1"), "ATM-1");
        Thread atm2 = new Thread(new ATMWithdrawal(account, 600, "ATM-2"), "ATM-2");
        Thread atm3 = new Thread(new ATMWithdrawal(account, 300, "ATM-3"), "ATM-3");

        atm1.start();
        atm2.start();
        atm3.start();
        atm1.join();
        atm2.join();
        atm3.join();

        System.out.println("  Final balance: " + account);

        // ── 5. Thread Communication ──────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  4. THREAD COMMUNICATION (wait/notify)   ║");
        System.out.println("╚══════════════════════════════════════════╝");

        SharedBuffer buffer   = new SharedBuffer();
        Thread producer = new Thread(new Producer(buffer), "Producer");
        Thread consumer = new Thread(new Consumer(buffer), "Consumer");

        producer.start();
        consumer.start();
        producer.join();
        consumer.join();

        // ── 6. Thread Info ───────────────────────────────────────
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  5. THREAD INFORMATION                   ║");
        System.out.println("╚══════════════════════════════════════════╝");

        Thread current = Thread.currentThread();
        System.out.println("  Current thread: " + current.getName());
        System.out.println("  Thread ID:      " + current.getId());
        System.out.println("  Priority:       " + current.getPriority() + " (1=MIN, 5=NORM, 10=MAX)");
        System.out.println("  isDaemon:       " + current.isDaemon());
        System.out.println("  Active threads: " + Thread.activeCount());

        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  SUMMARY                                 ║");
        System.out.println("╚══════════════════════════════════════════╝");
        System.out.println("  Thread class    → extend, override run(), call start()");
        System.out.println("  Runnable        → implement, pass to Thread, preferred");
        System.out.println("  start()         → creates new thread, calls run()");
        System.out.println("  join()          → wait for thread to finish");
        System.out.println("  sleep(ms)       → pause current thread");
        System.out.println("  synchronized    → prevent race conditions");
        System.out.println("  wait()/notify() → thread communication");
        System.out.println("  States: NEW → RUNNABLE → RUNNING → BLOCKED → TERMINATED");
    }
}
