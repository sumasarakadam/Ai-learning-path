# File Handling

## I/O Stream Types

| Stream Type         | Classes                                    | Use For           |
|---------------------|--------------------------------------------|-------------------|
| Character (Text)    | FileReader, FileWriter, BufferedReader, BufferedWriter, PrintWriter | Text files        |
| Byte (Binary)       | FileInputStream, FileOutputStream          | Binary/image files|

## Key Classes

```java
File file = new File("path/to/file.txt");
file.exists();        // check if file exists
file.createNewFile(); // create file
file.delete();        // delete file
file.length();        // file size in bytes
file.listFiles();     // list directory contents
```

## Writing Text

```java
// FileWriter (simple)
try (FileWriter fw = new FileWriter("file.txt")) {
    fw.write("Hello, World!\n");
}

// BufferedWriter (efficient, append)
try (BufferedWriter bw = new BufferedWriter(new FileWriter("file.txt", true))) {
    bw.write("New line");
    bw.newLine();
}

// PrintWriter (formatted)
try (PrintWriter pw = new PrintWriter("file.txt")) {
    pw.printf("%-10s %5d%n", "Ravi", 85);
}
```

## Reading Text

```java
// BufferedReader (line by line)
try (BufferedReader br = new BufferedReader(new FileReader("file.txt"))) {
    String line;
    while ((line = br.readLine()) != null) {
        System.out.println(line);
    }
}

// Read all lines at once (Java NIO)
List<String> lines = Files.readAllLines(Path.of("file.txt"));
```

## Best Practice: try-with-resources

```java
// Automatically closes stream — no need for finally { close() }
try (BufferedReader br = new BufferedReader(new FileReader("file.txt"))) {
    // use br
} catch (IOException e) {
    e.printStackTrace();
}
```

## File
- `FileHandlingExample.java` — File class, FileWriter, BufferedWriter, PrintWriter, FileReader, BufferedReader, FileInputStream/FileOutputStream, Student data manager
