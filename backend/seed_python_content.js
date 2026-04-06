/**
 * Seed: Python Domain — All 3 Phases
 * 410 = Python Foundations (easy)
 * 411 = Core Python Implementation (medium)
 * 412 = Advanced Python Architecture (hard)
 * Run: node seed_python_content.js
 */
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;
const pool = new Pool({ user: process.env.DB_USER, host: process.env.DB_HOST, database: process.env.DB_NAME, password: process.env.DB_PASSWORD, port: process.env.DB_PORT });

// ═══════════════════════════════════════════════
// TOPIC 410 — Python Foundations
// ═══════════════════════════════════════════════
const pythonFoundations = {
  sections: [
    {
      title: "Introduction to Python",
      icon: "🐍",
      concepts: [
        {
          name: "What is Python & Why Learn It",
          explanation: "Python is a high-level, interpreted, dynamically-typed programming language created by Guido van Rossum in 1991. It emphasises readability with significant whitespace.\n\nKey features:\n• Simple, English-like syntax\n• Interpreted — runs line by line, no compilation\n• Dynamically typed — no need to declare types\n• Multi-paradigm: procedural, OOP, functional\n• Huge ecosystem: 400,000+ packages on PyPI\n\nUsed in: Web development (Django, Flask), Data Science, AI/ML, Automation, Scripting, DevOps.\n\nFirst Python program:\nprint('Hello, World!')\n\nRun it:\npython3 hello.py\n\nPython 2 vs Python 3: Always use Python 3 (Python 2 reached end-of-life in 2020)."
        },
        {
          name: "Python Installation & Virtual Environments",
          explanation: "Install Python:\n1. Download from python.org (get 3.11 or 3.12)\n2. Verify: python --version\n3. pip is the package manager: pip install numpy\n\nVirtual Environment — isolate project dependencies:\n# Create virtual environment:\npython -m venv venv\n\n# Activate (Windows):\nvenv\\Scripts\\activate\n\n# Activate (macOS/Linux):\nsource venv/bin/activate\n\n# Install packages:\npip install requests pandas\n\n# Save dependencies:\npip freeze > requirements.txt\n\n# Install from requirements:\npip install -r requirements.txt\n\n# Deactivate:\ndeactivate\n\nIDEs: PyCharm (full-featured), VS Code + Python extension, Jupyter Notebook (data science).\n\nInteractive REPL (Read-Eval-Print Loop):\nType 'python' in terminal to get interactive shell:\n>>> 2 + 3\n5\n>>> print('Hello')\nHello"
        },
        {
          name: "Basic Syntax & Indentation",
          explanation: "Python uses INDENTATION (spaces/tabs) instead of braces {} to define code blocks.\n\n# Comments use the # symbol\n\n# If statement:\nage = 20\nif age >= 18:\n    print('Adult')      # 4 spaces indent\n    print('Can vote')   # same block\nelse:\n    print('Minor')\n\n# Indentation MUST be consistent:\nif True:\n    print('Correct')    # ✔\n  print('Wrong')       # ✗ IndentationError!\n\nMultiple statements on one line (discouraged):\nx = 1; y = 2; z = 3\n\nLine continuation:\ntotal = 100 + 200 + \\\n        300 + 400    # backslash continues the line\n\n# Or use parentheses (preferred):\ntotal = (100 + 200 +\n         300 + 400)\n\nPrint function:\nprint('Hello', 'World', sep=', ')   # Hello, World\nprint('Loading', end='...')          # no newline\nprint(f'Name: {name}, Age: {age}')  # f-string (Python 3.6+)"
        }
      ]
    },
    {
      title: "Variables & Data Types",
      icon: "📦",
      concepts: [
        {
          name: "Variables & Dynamic Typing",
          explanation: "Python variables are dynamically typed — the type is inferred from the value.\n\n# No type declaration needed:\nname    = 'Ravi'       # str\nage     = 25           # int\ngpa     = 9.1          # float\nis_pass = True         # bool\n\n# Type can change:\nx = 10          # x is int\nx = 'hello'     # x is now str (valid in Python!)\n\n# Check type:\nprint(type(age))    # <class 'int'>\nprint(type(name))   # <class 'str'>\n\n# isinstance() — preferred check:\nif isinstance(age, int):\n    print('age is an integer')\n\n# Multiple assignment:\na, b, c = 1, 2, 3\nprint(a, b, c)  # 1 2 3\n\n# Swap (no temp variable needed!):\na, b = b, a\nprint(a, b)  # 2 1\n\n# Augmented assignment:\ncount = 0\ncount += 1   # count = count + 1\ncount *= 2   # count = count * 2\n\n# Constants (convention — ALL_CAPS):\nMAX_SIZE = 100\nPI = 3.14159"
        },
        {
          name: "Numbers, Strings & Booleans",
          explanation: "NUMBERS:\n# Integer (unlimited precision):\na = 1_000_000    # underscores for readability\nb = 0xFF         # hex = 255\nc = 0b1010       # binary = 10\nd = 2 ** 10      # power = 1024\n10 / 3           # 3.3333... (true division)\n10 // 3          # 3 (floor division)\n10 % 3           # 1 (modulo/remainder)\nabs(-5)          # 5\nround(3.7)       # 4\n\n# Float:\npi = 3.14159\nimport math\nmath.sqrt(16)    # 4.0\nmath.floor(3.9)  # 3\nmath.ceil(3.1)   # 4\n\nSTRINGS (immutable):\nname = 'Alice'\ngreeting = \"Hello, World!\"\nmultiline = '''This spans\nmultiple lines'''\n\n# Indexing & slicing:\nname[0]       # 'A'    (first)\nname[-1]      # 'e'    (last)\nname[1:3]     # 'li'   (index 1 to 2)\nname[::-1]    # 'ecilA' (reversed)\n\n# String methods:\n'hello'.upper()          # 'HELLO'\n'  hello  '.strip()      # 'hello'\n'a,b,c'.split(',')       # ['a','b','c']\n','.join(['a','b','c'])  # 'a,b,c'\n'hello'.replace('l','r') # 'herro'\n'hello'.startswith('he') # True\nlen('hello')             # 5\n\n# f-strings (Python 3.6+):\nf'Hi {name}, you are {age} years old'  # best way\nf'Pi = {math.pi:.2f}'                  # Pi = 3.14\n\nBOOLEANS:\nprint(True and False)  # False\nprint(True or False)   # True\nprint(not True)        # False\n# Truthy: any non-zero, non-empty value\n# Falsy: 0, '', [], {}, None, False"
        },
        {
          name: "Lists, Tuples, Sets & Dictionaries",
          explanation: "LIST — ordered, mutable, allows duplicates:\nfruits = ['apple', 'banana', 'cherry']\nfruits.append('date')        # add end\nfruits.insert(1, 'avocado')  # insert at index\nfruits.remove('banana')      # remove by value\nfruits.pop()                 # remove & return last\nfruits.pop(0)                # remove & return index 0\nfruits.sort()                # sort in-place\nlen(fruits)                  # length\n2 in fruits                  # check membership\n\n# List slicing:\nnums = [0,1,2,3,4,5]\nnums[1:4]    # [1,2,3]\nnums[::2]    # [0,2,4] every 2nd\nnums[::-1]   # [5,4,3,2,1,0] reversed\n\nTUPLE — ordered, IMMUTABLE:\ncoords = (10, 20)\nx, y = coords             # unpacking\npoint = (3,)              # single-element tuple (note comma)\n\nSET — unordered, unique elements:\nunique = {1, 2, 3, 2, 1}  # {1, 2, 3}\nunique.add(4)\nunique.discard(2)\n{1,2,3} & {2,3,4}         # intersection {2,3}\n{1,2,3} | {2,3,4}         # union {1,2,3,4}\n\nDICTIONARY — key-value pairs:\nperson = {'name': 'Ravi', 'age': 25, 'city': 'Chennai'}\nperson['name']              # 'Ravi'\nperson.get('email', 'N/A')  # safe get with default\nperson['email'] = 'r@e.com' # add/update\ndel person['city']          # delete\n'name' in person            # True\nperson.keys()               # dict_keys\nperson.values()             # dict_values\nperson.items()              # dict_items — (key,value) pairs\n\nfor k, v in person.items():\n    print(f'{k}: {v}')"
        }
      ]
    },
    {
      title: "Control Flow",
      icon: "🔀",
      concepts: [
        {
          name: "if / elif / else",
          explanation: "score = 85\nif score >= 90:\n    grade = 'A'\nelif score >= 80:\n    grade = 'B'\nelif score >= 70:\n    grade = 'C'\nelse:\n    grade = 'F'\nprint(f'Grade: {grade}')  # Grade: B\n\nTernary (one-liner if-else):\nstatus = 'Pass' if score >= 50 else 'Fail'\n\nMatch statement (Python 3.10+):\nday = 'Monday'\nmatch day:\n    case 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday':\n        print('Weekday')\n    case 'Saturday' | 'Sunday':\n        print('Weekend')\n    case _:\n        print('Unknown')  # default\n\nComparison operators:\n==  !=  <  >  <=  >=\nis    # identity (same object)\nis not\nin    # membership\nnot in\n\nLogical operators: and, or, not\n\nChained comparisons (unique to Python):\nif 0 <= score <= 100:\n    print('Valid score')"
        },
        {
          name: "Loops – for & while",
          explanation: "FOR LOOP — iterate over any iterable:\n# Range:\nfor i in range(5):        # 0 1 2 3 4\n    print(i)\n\nfor i in range(1, 6):     # 1 2 3 4 5\n    print(i)\n\nfor i in range(0, 10, 2): # 0 2 4 6 8 (step 2)\n    print(i)\n\n# List:\nfor fruit in ['apple','banana','cherry']:\n    print(fruit)\n\n# String:\nfor char in 'Python':\n    print(char)\n\n# enumerate — index + value:\nfor i, fruit in enumerate(['apple','banana']):\n    print(f'{i}: {fruit}')  # 0: apple, 1: banana\n\n# zip — iterate two lists together:\nnames = ['Ravi', 'Priya']\nscores = [85, 92]\nfor name, score in zip(names, scores):\n    print(f'{name}: {score}')\n\nWHILE LOOP — repeat while condition true:\nn = 10\nwhile n > 0:\n    print(n)\n    n -= 2\n\n# while with break:\nwhile True:\n    data = input('Enter (q to quit): ')\n    if data == 'q':\n        break\n    print(f'You entered: {data}')\n\n# continue — skip to next iteration:\nfor i in range(10):\n    if i % 2 == 0:\n        continue  # skip evens\n    print(i)      # prints 1 3 5 7 9\n\n# for-else / while-else (unique to Python):\nfor n in [2, 3, 5]:\n    if n == 4:\n        break\nelse:\n    print('No 4 found')  # runs if loop didn't break"
        }
      ]
    },
    {
      title: "Functions",
      icon: "⚡",
      concepts: [
        {
          name: "Defining Functions, Arguments & Return",
          explanation: "def greet(name):\n    '''Greet a person by name.'''  # docstring\n    return f'Hello, {name}!'\n\nprint(greet('Ravi'))  # Hello, Ravi!\n\nDefault parameters:\ndef greet(name, greeting='Hello'):\n    return f'{greeting}, {name}!'\ngreet('Ravi')              # Hello, Ravi!\ngreet('Priya', 'Welcome')  # Welcome, Priya!\n\nKeyword arguments:\ndef create_user(name, age, city):\n    return f'{name},{age},{city}'\ncreate_user(age=25, city='Delhi', name='Kiran')  # order doesn't matter\n\n*args — variable positional arguments (tuple):\ndef total(*numbers):\n    return sum(numbers)\ntotal(1, 2, 3, 4, 5)  # 15\n\n**kwargs — variable keyword arguments (dict):\ndef describe(**attrs):\n    for key, val in attrs.items():\n        print(f'{key} = {val}')\ndescribe(name='Ravi', age=25, city='Mumbai')\n\nMultiple returns:\ndef min_max(nums):\n    return min(nums), max(nums)  # returns tuple\nlo, hi = min_max([3,1,5,2,4])\nprint(lo, hi)  # 1 5\n\nLambda (anonymous function):\nsquare = lambda x: x ** 2\nsquare(5)  # 25\ndouble = lambda x: x * 2\nadd = lambda a, b: a + b"
        },
        {
          name: "Scope, Closures & Recursion",
          explanation: "SCOPE (LEGB rule):\n# Local → Enclosing → Global → Built-in\n\nx = 'global'\n\ndef outer():\n    x = 'enclosing'\n    def inner():\n        x = 'local'\n        print(x)   # 'local'\n    inner()\n    print(x)       # 'enclosing'\n\nouter()\nprint(x)           # 'global'\n\n# global keyword:\ncount = 0\ndef increment():\n    global count   # modify global\n    count += 1\n\nCLOSURES — inner function captures outer variables:\ndef make_multiplier(factor):\n    def multiply(number):\n        return number * factor  # captures 'factor'\n    return multiply\n\ndouble = make_multiplier(2)\ntriple = make_multiplier(3)\nprint(double(5))  # 10\nprint(triple(5))  # 15\n\nRECURSION:\ndef factorial(n):\n    if n == 0 or n == 1:\n        return 1          # base case\n    return n * factorial(n - 1)  # recursive case\n\nprint(factorial(5))  # 120\n\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)\n\n# sys.setrecursionlimit(2000) to increase limit"
        }
      ]
    }
  ]
};

// ═══════════════════════════════════════════════
// TOPIC 411 — Core Python Implementation
// ═══════════════════════════════════════════════
const pythonImplementation = {
  sections: [
    {
      title: "Object-Oriented Programming",
      icon: "🏗️",
      concepts: [
        {
          name: "Classes, Objects & Methods",
          explanation: "class Student:\n    school = 'Python Academy'  # class variable (shared)\n\n    def __init__(self, name, age, gpa):\n        '''Constructor — runs when object created'''\n        self.name = name   # instance variable\n        self.age  = age\n        self.gpa  = gpa\n\n    def study(self, subject):\n        return f'{self.name} is studying {subject}'\n\n    def __str__(self):\n        '''Called by print() or str()'''\n        return f'Student({self.name}, GPA={self.gpa})'\n\n    def __repr__(self):\n        return f'Student(name={self.name!r}, age={self.age}, gpa={self.gpa})'\n\n    def __eq__(self, other):\n        return self.name == other.name and self.gpa == other.gpa\n\n# Create objects:\ns1 = Student('Ravi', 20, 9.1)\ns2 = Student('Priya', 21, 9.5)\nprint(s1)              # Student(Ravi, GPA=9.1)\nprint(s1.study('Math'))  # Ravi is studying Math\nprint(Student.school)    # Python Academy\n\n# Properties:\nclass Circle:\n    def __init__(self, radius):\n        self._radius = radius\n\n    @property\n    def radius(self):\n        return self._radius\n\n    @radius.setter\n    def radius(self, value):\n        if value <= 0:\n            raise ValueError('Radius must be positive')\n        self._radius = value\n\n    @property\n    def area(self):\n        import math\n        return math.pi * self._radius ** 2\n\nc = Circle(5)\nprint(c.area)   # 78.54\nc.radius = 10   # uses setter\nprint(c.area)   # 314.16"
        },
        {
          name: "Inheritance & Polymorphism",
          explanation: "class Animal:\n    def __init__(self, name, sound):\n        self.name  = name\n        self.sound = sound\n\n    def speak(self):\n        return f'{self.name} says {self.sound}'\n\n    def __str__(self):\n        return f'{self.__class__.__name__}({self.name})'\n\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name, 'Woof!')  # call parent __init__\n        self.breed = breed\n\n    def fetch(self):\n        return f'{self.name} fetches the ball!'\n\nclass Cat(Animal):\n    def __init__(self, name):\n        super().__init__(name, 'Meow!')\n\n    def speak(self):\n        return f'{self.name} purrs... {self.sound}'\n\n# Polymorphism:\nanimals = [Dog('Buddy','Labrador'), Cat('Whiskers'), Animal('Parrot','Hello!')]\nfor a in animals:\n    print(a.speak())  # each calls its OWN speak()\n\n# Multiple Inheritance:\nclass Flyable:\n    def fly(self): return 'Flying!'\n\nclass Swimmable:\n    def swim(self): return 'Swimming!'\n\nclass Duck(Animal, Flyable, Swimmable):\n    pass\n\nd = Duck('Donald', 'Quack!')\nprint(d.fly())   # Flying!\nprint(d.swim())  # Swimming!\nprint(d.speak()) # Donald says Quack!\n\n# isinstance / issubclass:\nprint(isinstance(d, Animal))    # True\nprint(issubclass(Dog, Animal))  # True"
        }
      ]
    },
    {
      title: "Exception Handling & File I/O",
      icon: "⚠️",
      concepts: [
        {
          name: "Exception Handling",
          explanation: "try:\n    x = int(input('Enter number: '))\n    result = 100 / x\n    print(f'Result: {result}')\nexcept ValueError:\n    print('Not a valid number!')\nexcept ZeroDivisionError:\n    print('Cannot divide by zero!')\nexcept (TypeError, RuntimeError) as e:\n    print(f'Error: {e}')\nexcept Exception as e:\n    print(f'Unexpected: {e}')\nelse:\n    print('No exception occurred!')   # runs if NO exception\nfinally:\n    print('Always runs — cleanup here')\n\nCustom Exceptions:\nclass InsufficientFundsError(Exception):\n    def __init__(self, amount, balance):\n        self.amount  = amount\n        self.balance = balance\n        super().__init__(f'Need ₹{amount}, have ₹{balance}')\n\nclass BankAccount:\n    def __init__(self, balance):\n        self.balance = balance\n\n    def withdraw(self, amount):\n        if amount > self.balance:\n            raise InsufficientFundsError(amount, self.balance)\n        self.balance -= amount\n        return self.balance\n\nacc = BankAccount(1000)\ntry:\n    acc.withdraw(1500)\nexcept InsufficientFundsError as e:\n    print(e)  # Need ₹1500, have ₹1000\n\n# Re-raise:\ntry:\n    risky_operation()\nexcept ValueError:\n    log_error()\n    raise  # re-raise same exception"
        },
        {
          name: "File Handling",
          explanation: "# Context manager — auto-closes file:\nwith open('students.txt', 'w') as f:\n    f.write('Ravi Kumar, 85\\n')\n    f.write('Priya Sharma, 92\\n')\n    f.writelines(['Kiran Reddy, 78\\n', 'Asha Singh, 95\\n'])\n\n# Read entire file:\nwith open('students.txt', 'r') as f:\n    content = f.read()          # entire file as string\n\n# Read line by line (memory efficient):\nwith open('students.txt', 'r') as f:\n    for line in f:\n        name, score = line.strip().split(', ')\n        print(f'{name}: {score}')\n\n# Read all lines as list:\nwith open('students.txt') as f:\n    lines = f.readlines()\n\n# Append mode:\nwith open('students.txt', 'a') as f:\n    f.write('New Student, 88\\n')\n\n# CSV files:\nimport csv\n\n# Write CSV:\nwith open('scores.csv', 'w', newline='') as f:\n    writer = csv.writer(f)\n    writer.writerow(['Name', 'Score', 'Grade'])\n    writer.writerows([['Ravi',85,'B'],['Priya',92,'A']])\n\n# Read CSV as dicts:\nwith open('scores.csv') as f:\n    reader = csv.DictReader(f)\n    for row in reader:\n        print(row['Name'], row['Score'])\n\n# JSON files:\nimport json\ndata = {'name': 'Ravi', 'scores': [85, 92, 78]}\n\nwith open('data.json', 'w') as f:\n    json.dump(data, f, indent=2)\n\nwith open('data.json') as f:\n    loaded = json.load(f)\nprint(loaded['name'])  # Ravi"
        }
      ]
    },
    {
      title: "Python Power Features",
      icon: "🔬",
      concepts: [
        {
          name: "List Comprehensions, Generators & Decorators",
          explanation: "LIST COMPREHENSIONS — concise list creation:\n# Basic:\nsquares = [x**2 for x in range(10)]\n# [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]\n\n# With condition:\nevens = [x for x in range(20) if x % 2 == 0]\n\n# Nested:\nmatrix = [[i*j for j in range(1,4)] for i in range(1,4)]\n\n# Dict comprehension:\nword_len = {word: len(word) for word in ['Python','Java','Rust']}\n# {'Python': 6, 'Java': 4, 'Rust': 4}\n\n# Set comprehension:\nunique_lengths = {len(w) for w in ['hi','hello','hey','world']}\n\nGENERATORS — lazy iteration, memory efficient:\ndef count_up(limit):\n    n = 0\n    while n < limit:\n        yield n      # yield pauses & returns value\n        n += 1\n\nfor num in count_up(5):\n    print(num)     # 0 1 2 3 4\n\n# Generator expression (like list comprehension but lazy):\ngen = (x**2 for x in range(1_000_000))  # no memory used yet\nnext(gen)   # 0\nnext(gen)   # 1\n\nDECORATORS — wrap functions to add behaviour:\nfrom functools import wraps\nimport time\n\ndef timer(func):\n    @wraps(func)   # preserves function name/docstring\n    def wrapper(*args, **kwargs):\n        start  = time.perf_counter()\n        result = func(*args, **kwargs)\n        end    = time.perf_counter()\n        print(f'{func.__name__} took {end-start:.4f}s')\n        return result\n    return wrapper\n\n@timer\ndef slow_function():\n    time.sleep(0.5)\n    return 'done'\n\nslow_function()  # slow_function took 0.5001s"
        },
        {
          name: "Itertools, Collections & Regular Expressions",
          explanation: "ITERTOOLS — functional iteration:\nimport itertools\n\n# chain — combine iterables:\nlist(itertools.chain([1,2], [3,4], [5]))  # [1,2,3,4,5]\n\n# product — cartesian product:\nlist(itertools.product('AB', [1,2]))\n# [('A',1),('A',2),('B',1),('B',2)]\n\n# combinations & permutations:\nlist(itertools.combinations([1,2,3], 2))\n# [(1,2),(1,3),(2,3)]\n\n# groupby:\nimport itertools\ndata = [('A', 1),('A', 2),('B', 3),('B', 4)]\nfor key, group in itertools.groupby(data, key=lambda x: x[0]):\n    print(key, list(group))\n\nCOLLECTIONS module:\nfrom collections import Counter, defaultdict, OrderedDict, namedtuple, deque\n\n# Counter — count occurrences:\nwords = ['apple','banana','apple','cherry','banana','apple']\nc = Counter(words)\nprint(c.most_common(2))  # [('apple',3),('banana',2)]\n\n# defaultdict — default value for missing keys:\ndd = defaultdict(list)\ndd['fruits'].append('apple')  # no KeyError!\ndd['fruits'].append('banana')\n\n# deque — fast append/pop from both ends:\nd = deque([1,2,3])\nd.appendleft(0)  # [0,1,2,3]\nd.popleft()      # 0\nd.rotate(1)      # [3,1,2]\n\n# namedtuple — tuple with names:\nPoint = namedtuple('Point', ['x','y'])\np = Point(3, 4)\nprint(p.x, p.y)  # 3 4\n\nREGULAR EXPRESSIONS:\nimport re\ntext = 'Call us at 9876543210 or 9123456789'\nphones = re.findall(r'\\d{10}', text)  # ['9876543210','9123456789']\n\nemail = 'user@example.com'\nif re.match(r'^[\\w.-]+@[\\w.-]+\\.\\w+$', email):\n    print('Valid email')\n\ncleaned = re.sub(r'\\s+', ' ', 'too   many   spaces')  # 'too many spaces'"
        }
      ]
    },
    {
      title: "Modules & Packages",
      icon: "📦",
      concepts: [
        {
          name: "Modules, Packages & Standard Library",
          explanation: "MODULE — any .py file:\n# math_utils.py\ndef add(a, b): return a + b\ndef square(n): return n ** 2\nPI = 3.14159\n\n# Import in another file:\nimport math_utils\nprint(math_utils.add(2, 3))       # 5\n\nfrom math_utils import square, PI\nprint(square(4))                   # 16\n\nimport math_utils as mu\nprint(mu.PI)                       # 3.14159\n\nPACKAGE — directory with __init__.py:\nmypackage/\n├── __init__.py\n├── utils.py\n└── models.py\n\nfrom mypackage.utils import helper\n\nKEY STANDARD LIBRARY MODULES:\nimport os\nos.getcwd()           # current directory\nos.listdir('.')       # list files\nos.path.join('.','data','file.txt')  # path joining\nos.makedirs('new/dir', exist_ok=True)\n\nimport sys\nsys.argv[1]           # command line argument 1\nsys.exit(0)           # exit program\n\nimport datetime\nnow = datetime.datetime.now()\nprint(now.strftime('%Y-%m-%d %H:%M:%S'))\ntomorrow = now + datetime.timedelta(days=1)\n\nimport random\nrandom.randint(1, 6)            # dice roll\nrandom.choice(['a','b','c'])    # random pick\nrandom.shuffle(my_list)        # shuffle in-place\nrandom.sample(range(100), 10)  # 10 unique random numbers\n\nimport pathlib\np = pathlib.Path('data') / 'file.txt'\np.write_text('Hello!')\np.read_text()    # 'Hello!'"
        }
      ]
    }
  ]
};

// ═══════════════════════════════════════════════
// TOPIC 412 — Advanced Python Architecture
// ═══════════════════════════════════════════════
const pythonAdvanced = {
  sections: [
    {
      title: "Async Programming & Concurrency",
      icon: "⚡",
      concepts: [
        {
          name: "async / await & asyncio",
          explanation: "Async programming enables concurrency without threads — ideal for I/O-heavy code.\n\nimport asyncio\nimport aiohttp  # pip install aiohttp\n\nasync def fetch_url(session, url):\n    async with session.get(url) as response:\n        return await response.text()\n\nasync def main():\n    urls = [\n        'https://httpbin.org/get',\n        'https://api.github.com',\n        'https://jsonplaceholder.typicode.com/users',\n    ]\n    async with aiohttp.ClientSession() as session:\n        # Fetch ALL concurrently (much faster than sequential):\n        tasks = [fetch_url(session, url) for url in urls]\n        results = await asyncio.gather(*tasks)\n        for url, result in zip(urls, results):\n            print(f'{url}: {len(result)} chars')\n\nasyncio.run(main())\n\nAsync generators:\nasync def async_range(n):\n    for i in range(n):\n        await asyncio.sleep(0.1)  # simulate async I/O\n        yield i\n\nasync def consume():\n    async for value in async_range(5):\n        print(value)\n\nEvent loop tasks:\nasync def worker(name, delay):\n    print(f'{name} started')\n    await asyncio.sleep(delay)\n    print(f'{name} done after {delay}s')\n\nasync def main():\n    t1 = asyncio.create_task(worker('Task A', 2))\n    t2 = asyncio.create_task(worker('Task B', 1))\n    await t1\n    await t2\n    # B finishes before A (shorter delay)"
        },
        {
          name: "Threading, Multiprocessing & concurrent.futures",
          explanation: "THREADING — best for I/O-bound tasks (GIL prevents true CPU parallelism):\nimport threading\n\nresults = []\nlock = threading.Lock()\n\ndef fetch_data(url):\n    data = requests.get(url).json()\n    with lock:                 # thread-safe access\n        results.append(data)\n\nthreads = []\nfor url in urls:\n    t = threading.Thread(target=fetch_data, args=(url,))\n    threads.append(t)\n    t.start()\n\nfor t in threads:\n    t.join()  # wait for all threads\n\nMULTIPROCESSING — true parallelism for CPU-bound tasks:\nfrom multiprocessing import Pool, cpu_count\n\ndef heavy_compute(n):\n    return sum(i**2 for i in range(n))\n\nif __name__ == '__main__':\n    nums = [1_000_000] * 8\n    with Pool(processes=cpu_count()) as pool:\n        results = pool.map(heavy_compute, nums)\n    print(results)\n\nconcurrent.futures — unified API:\nfrom concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor, as_completed\n\n# Thread pool (I/O):\nwith ThreadPoolExecutor(max_workers=5) as executor:\n    futures = {executor.submit(fetch, url): url for url in urls}\n    for future in as_completed(futures):\n        url = futures[future]\n        try:\n            data = future.result()\n        except Exception as e:\n            print(f'{url} failed: {e}')\n\n# Process pool (CPU):\nwith ProcessPoolExecutor() as executor:\n    results = list(executor.map(heavy_compute, nums))"
        }
      ]
    },
    {
      title: "Metaclasses & Advanced OOP",
      icon: "🔬",
      concepts: [
        {
          name: "Metaclasses, Descriptors & Context Managers",
          explanation: "METACLASS — class of a class (controls class creation):\nclass SingletonMeta(type):\n    _instances = {}\n\n    def __call__(cls, *args, **kwargs):\n        if cls not in cls._instances:\n            cls._instances[cls] = super().__call__(*args, **kwargs)\n        return cls._instances[cls]\n\nclass Database(metaclass=SingletonMeta):\n    def __init__(self, url):\n        self.url = url\n\nd1 = Database('postgres://localhost/db')\nd2 = Database('different_url')\nprint(d1 is d2)   # True — same object!\n\nDESCRIPTOR — control attribute access:\nclass Validated:\n    def __set_name__(self, owner, name):\n        self.name = f'_v_{name}'\n\n    def __get__(self, obj, objtype=None):\n        return getattr(obj, self.name, None)\n\n    def __set__(self, obj, value):\n        if not isinstance(value, (int, float)) or value < 0:\n            raise ValueError(f'{self.name} must be non-negative number')\n        setattr(obj, self.name, value)\n\nclass Product:\n    price = Validated()\n    quantity = Validated()\n\np = Product()\np.price = 99.9    # OK\np.price = -10     # ValueError!\n\nCONTEXT MANAGER:\nclass DatabaseConnection:\n    def __init__(self, url):\n        self.url = url\n\n    def __enter__(self):\n        print(f'Connecting to {self.url}')\n        self.conn = connect(self.url)\n        return self.conn\n\n    def __exit__(self, exc_type, exc_val, exc_tb):\n        self.conn.close()\n        print('Connection closed')\n        return False  # don't suppress exceptions\n\nwith DatabaseConnection('postgres://localhost') as conn:\n    conn.execute('SELECT * FROM users')"
        },
        {
          name: "Type Hints & Design Patterns",
          explanation: "TYPE HINTS (Python 3.5+):\nfrom typing import Optional, Union, List, Dict, Tuple, Any, Callable\n\ndef greet(name: str) -> str:\n    return f'Hello, {name}'\n\ndef process_scores(\n    scores: List[float],\n    threshold: float = 60.0,\n    callback: Optional[Callable[[str], None]] = None\n) -> Dict[str, Union[float, bool]]:\n    avg = sum(scores) / len(scores)\n    passed = avg >= threshold\n    if callback:\n        callback(f'Average: {avg:.1f}')\n    return {'average': avg, 'passed': passed}\n\n# Python 3.10+ simplified:\ndef handle(value: int | str | None) -> str:\n    match value:\n        case None:  return 'empty'\n        case int(): return f'integer: {value}'\n        case str(): return f'string: {value}'\n\nDataclasses:\nfrom dataclasses import dataclass, field\nfrom typing import List\n\n@dataclass\nclass Student:\n    name: str\n    age: int\n    gpa: float = 0.0\n    courses: List[str] = field(default_factory=list)\n\n    def __post_init__(self):\n        if self.gpa < 0 or self.gpa > 10:\n            raise ValueError('GPA must be 0-10')\n\ns = Student('Ravi', 20, 9.1, ['Math', 'CS'])\nprint(s)  # Student(name='Ravi', age=20, gpa=9.1, courses=['Math','CS'])\n\n# Dataclass auto-generates __init__, __repr__, __eq__"
        }
      ]
    },
    {
      title: "Networking & Web Services",
      icon: "🌐",
      concepts: [
        {
          name: "HTTP Requests with requests & aiohttp",
          explanation: "Connecting to APIs is a core Python skill.\n\n# Synchronous (requests):\nimport requests\nresp = requests.get('https://api.github.com/users/python')\ndata = resp.json()\nprint(data['name'])  # 'Python'\n\n# POST request:\nrequests.post('https://httpbin.org/post', json={'key': 'value'})\n\n# Asynchronous (aiohttp):\nimport aiohttp\nimport asyncio\nasync def fetch():\n    async with aiohttp.ClientSession() as session:\n        async with session.get('https://python.org') as r:\n            return await r.text()"
        },
        {
          name: "Building Web APIs with FastAPI",
          explanation: "FastAPI is the modern standard for high-performance Python APIs.\n\nfrom fastapi import FastAPI\napp = FastAPI()\n\n@app.get('/')\ndef read_root():\n    return {'Hello': 'World'}\n\n@app.get('/items/{item_id}')\ndef read_item(item_id: int):\n    return {'item_id': item_id}\n\n# Run with: uvicorn main:app --reload"
        }
      ]
    },
    {
      title: "Python Security & Best Practices",
      icon: "🛡️",
      concepts: [
        {
          name: "Security Fundamentals (SQLi, XSS, Secret Management)",
          explanation: "Writing secure Python code is critical.\n\n# ❌ BAD: SQL Injection vulnerable\ncursor.execute(f'SELECT * FROM users WHERE name = \"{user_input}\"')\n\n# ✅ GOOD: Parameterized query\ncursor.execute('SELECT * FROM users WHERE name = %s', (user_input,))\n\n# Environment variables for secrets:\nimport os\ndb_pass = os.getenv('DB_PASSWORD')  # Never hardcode secrets!\n\n# Hashing passwords:\nimport bcrypt\npwd = b'secret'\nsalt = bcrypt.gensalt()\nhash = bcrypt.hashpw(pwd, salt)"
        },
        {
          name: "PEP 8 & Clean Code Principles",
          explanation: "Follow PEP 8 for readability.\n\n• Indentation: 4 spaces\n• Variable names: snake_case\n• Class names: PascalCase\n• Line length: 79 characters\n• Docstrings: Use triple quotes \"\"\"doc\"\"\"\n\nTools:\n• Black: Deterministic code formatter\n• Flake8/Pylint: Linting\n• MyPy: Static type checking"
        }
      ]
    },
    {
      title: "Cloud & DevOps with Python",
      icon: "☁️",
      concepts: [
        {
          name: "Dockerizing Python Applications",
          explanation: "Containerize your app for consistent deployment.\n\n# Dockerfile example:\nFROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD [\"python\", \"app.py\"]"
        },
        {
          name: "AWS SDK (Boto3) Basics",
          explanation: "Interacting with cloud services like S3.\n\nimport boto3\ns3 = boto3.client('s3')\ns3.upload_file('local.txt', 'my-bucket', 'remote.txt')\n\n# List buckets:\nresp = s3.list_buckets()\nfor b in resp['Buckets']:\n    print(b['Name'])"
        }
      ]
    }
  ]
};

// ═════════════════════════════════════
// Seed helper
// ═════════════════════════════════════
async function seedTopic(topicId, content, label) {
  const jsonContent = JSON.stringify(content);
  const existing = await pool.query(
    `SELECT id FROM content WHERE topic_id=$1 AND material_type='explanation'`, [topicId]
  );
  if (existing.rows.length > 0) {
    await pool.query(`UPDATE content SET content=$1 WHERE topic_id=$2 AND material_type='explanation'`, [jsonContent, topicId]);
    console.log(`  ✅ Updated topic ${topicId} (${label})`);
  } else {
    await pool.query(`INSERT INTO content (topic_id,material_type,content) VALUES($1,'explanation',$2)`, [topicId, jsonContent]);
    console.log(`  ✅ Inserted topic ${topicId} (${label})`);
  }
  const total = content.sections.reduce((a,s)=>a+s.concepts.length,0);
  console.log(`     ${content.sections.length} sections, ${total} concepts`);
}

async function main() {
  console.log('══════════════════════════════════════');
  console.log(' Seeding Python Domain (410, 411, 412)');
  console.log('══════════════════════════════════════');
  try {
    await seedTopic(410, pythonFoundations,   'Python Foundations');
    await seedTopic(411, pythonImplementation,'Core Python Implementation');
    await seedTopic(412, pythonAdvanced,      'Advanced Python Architecture');
    console.log('\n🐍 Python domain seeded successfully!');
  } catch(e) {
    console.error('❌', e.message);
  } finally {
    await pool.end();
  }
}
main();
