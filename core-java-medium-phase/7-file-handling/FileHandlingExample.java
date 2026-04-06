/**
 * ============================================================
 * TOPIC 7: FILE HANDLING
 * ============================================================
 *
 * File Handling in Java — I/O Streams:
 *
 * Character Streams (text):            Byte Streams (binary):
 *   FileReader / FileWriter              FileInputStream / FileOutputStream
 *   BufferedReader / BufferedWriter      BufferedInputStream / BufferedOutputStream
 *
 * Key classes:
 *   File               → represents file/directory path
 *   FileWriter         → write characters to file
 *   BufferedWriter     → buffered writing (efficient)
 *   FileReader         → read characters from file
 *   BufferedReader     → buffered reading line by line
 *   PrintWriter        → formatted text output
 *   FileInputStream    → read raw bytes
 *   FileOutputStream   → write raw bytes
 *
 * Best practice: use try-with-resources → auto-closes streams
 */

import java.io.*;
import java.nio.file.*;
import java.util.*;

public class FileHandlingExample {

    private static final String BASE_DIR = System.getProperty("java.io.tmpdir") + File.separator + "java_filehandling";

    // ─────────────────────────────────────────────
    // 1. FILE CLASS — create, check, list
    // ─────────────────────────────────────────────
    static void demonstrateFileClass() {
        System.out.println("╔══════════════════════════════════════════╗");
        System.out.println("║  1. File CLASS                           ║");
        System.out.println("╚══════════════════════════════════════════╝");

        // Create directory
        File dir = new File(BASE_DIR);
        if (!dir.exists()) {
            boolean created = dir.mkdirs();
            System.out.println("  Directory created: " + created + " → " + dir.getAbsolutePath());
        } else {
            System.out.println("  Directory exists: " + dir.getAbsolutePath());
        }

        File file = new File(BASE_DIR + File.separator + "sample.txt");

        System.out.println("\n  File properties before creation:");
        System.out.println("  Path:     " + file.getPath());
        System.out.println("  Exists:   " + file.exists());
        System.out.println("  isFile:   " + file.isFile());
        System.out.println("  isDir:    " + file.isDirectory());

        try {
            boolean created = file.createNewFile();
            System.out.println("\n  After createNewFile():");
            System.out.println("  Created: " + created);
            System.out.println("  Exists:  " + file.exists());
            System.out.println("  Can read:  "  + file.canRead());
            System.out.println("  Can write: "  + file.canWrite());
        } catch (IOException e) {
            System.out.println("  ✗ Error creating file: " + e.getMessage());
        }

        // List directory contents
        File[] files = dir.listFiles();
        System.out.println("\n  Contents of " + dir.getName() + ":");
        if (files != null) {
            for (File f : files) {
                System.out.println("  - " + f.getName() + (f.isDirectory() ? "/" : " (" + f.length() + " bytes)"));
            }
        }
    }

    // ─────────────────────────────────────────────
    // 2. FileWriter & BufferedWriter — Writing Text
    // ─────────────────────────────────────────────
    static void demonstrateWriting() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  2. WRITING FILES                        ║");
        System.out.println("╚══════════════════════════════════════════╝");

        String filePath = BASE_DIR + File.separator + "students.txt";

        // ── FileWriter (direct) ──
        System.out.println("  ▶ FileWriter (overwrite):");
        try (FileWriter fw = new FileWriter(filePath)) {
            fw.write("=== Student Records ===\n");
            fw.write("Name: Ravi Kumar    | Score: 85 | Grade: A\n");
            fw.write("Name: Priya Sharma  | Score: 92 | Grade: A+\n");
            System.out.println("  ✔ Written with FileWriter");
        } catch (IOException e) {
            System.out.println("  ✗ Write error: " + e.getMessage());
        }

        // ── BufferedWriter (efficient, append mode) ──
        System.out.println("\n  ▶ BufferedWriter (append mode):");
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(filePath, true))) {
            bw.write("Name: Kiran Patel   | Score: 78 | Grade: B+");
            bw.newLine();                              // OS-independent newline
            bw.write("Name: Asha Singh    | Score: 95 | Grade: A+");
            bw.newLine();
            bw.flush();                                // flush buffer to disk
            System.out.println("  ✔ Appended with BufferedWriter");
        } catch (IOException e) {
            System.out.println("  ✗ Write error: " + e.getMessage());
        }

        // ── PrintWriter (formatted output) ──
        String csvPath = BASE_DIR + File.separator + "scores.csv";
        System.out.println("\n  ▶ PrintWriter (formatted CSV):");
        try (PrintWriter pw = new PrintWriter(new FileWriter(csvPath))) {
            pw.println("Name,Score,Grade");
            pw.printf("%-15s,%3d,%s%n", "Ravi Kumar",   85, "A");
            pw.printf("%-15s,%3d,%s%n", "Priya Sharma", 92, "A+");
            pw.printf("%-15s,%3d,%s%n", "Kiran Patel",  78, "B+");
            pw.printf("%-15s,%3d,%s%n", "Asha Singh",   95, "A+");
            System.out.println("  ✔ CSV written with PrintWriter");
        } catch (IOException e) {
            System.out.println("  ✗ Write error: " + e.getMessage());
        }
    }

    // ─────────────────────────────────────────────
    // 3. FileReader & BufferedReader — Reading Text
    // ─────────────────────────────────────────────
    static void demonstrateReading() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  3. READING FILES                        ║");
        System.out.println("╚══════════════════════════════════════════╝");

        String filePath = BASE_DIR + File.separator + "students.txt";

        // ── BufferedReader line by line ──
        System.out.println("  ▶ BufferedReader (line by line):");
        try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
            String line;
            int lineNum = 1;
            while ((line = br.readLine()) != null) {
                System.out.println("    " + lineNum++ + ": " + line);
            }
        } catch (FileNotFoundException e) {
            System.out.println("  ✗ File not found: " + filePath);
        } catch (IOException e) {
            System.out.println("  ✗ Read error: " + e.getMessage());
        }

        // ── Read CSV and parse ──
        String csvPath = BASE_DIR + File.separator + "scores.csv";
        System.out.println("\n  ▶ Reading CSV with data parsing:");
        try (BufferedReader br = new BufferedReader(new FileReader(csvPath))) {
            String header = br.readLine();
            System.out.println("  Columns: " + header);
            System.out.println("  ─────────────────────────");
            String line;
            while ((line = br.readLine()) != null) {
                String[] parts = line.split(",");
                if (parts.length >= 3) {
                    System.out.printf("  Name: %-15s Score: %s  Grade: %s%n",
                            parts[0].trim(), parts[1].trim(), parts[2].trim());
                }
            }
        } catch (IOException e) {
            System.out.println("  ✗ Read error: " + e.getMessage());
        }

        // ── Read all lines at once (Java NIO) ──
        System.out.println("\n  ▶ Reading all lines at once (Files.readAllLines):");
        try {
            List<String> lines = Files.readAllLines(Path.of(filePath));
            System.out.println("  Total lines: " + lines.size());
            System.out.println("  First line: " + lines.get(0));
            System.out.println("  Last line:  " + lines.get(lines.size() - 1));
        } catch (IOException e) {
            System.out.println("  ✗ Error: " + e.getMessage());
        }
    }

    // ─────────────────────────────────────────────
    // 4. FileInputStream & FileOutputStream (Bytes)
    // ─────────────────────────────────────────────
    static void demonstrateByteStreams() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  4. BYTE STREAMS (Binary I/O)            ║");
        System.out.println("╚══════════════════════════════════════════╝");

        String srcPath  = BASE_DIR + File.separator + "students.txt";
        String destPath = BASE_DIR + File.separator + "students_copy.txt";

        // Copy file using byte streams
        System.out.println("  ▶ File copy using FileInputStream + FileOutputStream:");
        try (FileInputStream  fis = new FileInputStream(srcPath);
             FileOutputStream fos = new FileOutputStream(destPath)) {

            byte[] buffer = new byte[1024];
            int bytesRead;
            long totalBytes = 0;

            while ((bytesRead = fis.read(buffer)) != -1) {
                fos.write(buffer, 0, bytesRead);
                totalBytes += bytesRead;
            }
            System.out.println("  ✔ Copied " + totalBytes + " bytes from students.txt → students_copy.txt");

        } catch (IOException e) {
            System.out.println("  ✗ Copy error: " + e.getMessage());
        }

        // Verify copy
        File copy    = new File(destPath);
        File original = new File(srcPath);
        System.out.println("  Original size: " + original.length() + " bytes");
        System.out.println("  Copy size:     " + copy.length()     + " bytes");
        System.out.println("  Identical:     " + (original.length() == copy.length()));
    }

    // ─────────────────────────────────────────────
    // 5. REAL-WORLD EXAMPLE — Student Data Manager
    // ─────────────────────────────────────────────
    static void demonstrateStudentDataManager() {
        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  5. STUDENT DATA MANAGER                 ║");
        System.out.println("╚══════════════════════════════════════════╝");

        String dataFile = BASE_DIR + File.separator + "quiz_results.txt";

        // Save quiz results
        System.out.println("  ▶ Saving quiz results...");
        String[][] results = {
            {"Ravi",  "Loops",        "8", "10"},
            {"Priya", "Collections",  "9", "10"},
            {"Kiran", "OOP",          "7", "10"},
            {"Asha",  "Generics",     "10","10"},
        };

        try (PrintWriter pw = new PrintWriter(new BufferedWriter(new FileWriter(dataFile)))) {
            pw.println("Quiz Results - " + new java.util.Date());
            pw.println("─".repeat(50));
            pw.printf("%-10s %-15s %s%n", "Student", "Topic", "Score");
            pw.println("─".repeat(50));
            for (String[] r : results) {
                pw.printf("%-10s %-15s %s/%s%n", r[0], r[1], r[2], r[3]);
            }
            System.out.println("  ✔ Quiz results saved to: " + dataFile);
        } catch (IOException e) {
            System.out.println("  ✗ Save error: " + e.getMessage());
        }

        // Read and display
        System.out.println("\n  ▶ Loading quiz results...");
        try (BufferedReader br = new BufferedReader(new FileReader(dataFile))) {
            String line;
            while ((line = br.readLine()) != null) {
                System.out.println("  " + line);
            }
        } catch (IOException e) {
            System.out.println("  ✗ Load error: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        demonstrateFileClass();
        demonstrateWriting();
        demonstrateReading();
        demonstrateByteStreams();
        demonstrateStudentDataManager();

        System.out.println("\n╔══════════════════════════════════════════╗");
        System.out.println("║  SUMMARY                                 ║");
        System.out.println("╚══════════════════════════════════════════╝");
        System.out.println("  File           → path info, create/delete/list");
        System.out.println("  FileWriter     → write text (character stream)");
        System.out.println("  BufferedWriter → efficient buffered text writing");
        System.out.println("  PrintWriter    → formatted text output");
        System.out.println("  FileReader     → read text (character stream)");
        System.out.println("  BufferedReader → efficient line-by-line reading");
        System.out.println("  FileInputStream→ read raw bytes");
        System.out.println("  FileOutputStream→write raw bytes");
        System.out.println("  try-with-resources → auto-closes streams (best practice)");
    }
}
