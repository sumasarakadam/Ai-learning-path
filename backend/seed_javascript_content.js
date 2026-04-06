/**
 * Seed: JavaScript Domain — All 3 Phases (416, 417, 418)
 * Run: node seed_javascript_content.js
 */
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;
const pool = new Pool({ user:process.env.DB_USER, host:process.env.DB_HOST, database:process.env.DB_NAME, password:process.env.DB_PASSWORD, port:process.env.DB_PORT });

const jsFoundations = { sections: [
  { title:"Introduction to JavaScript", icon:"🟡", concepts:[
    { name:"What is JavaScript & How It Works", explanation:"JavaScript (JS) is the only language natively understood by web browsers. It makes pages interactive, handles events, communicates with servers, and powers frameworks like React.\n\nAdd JS to HTML:\n<script src='app.js' defer></script>\n\nConsole:\nconsole.log('Hello, World!');\nconsole.warn('Watch out!');\nconsole.error('Something broke');" },
    { name:"Variables: var, let, const", explanation:"const — preferred (cannot reassign):\nconst name = 'Ravi';\nlet — block-scoped, reassignable:\nlet score = 0;\nvar — avoid (function-scoped, hoisted)." },
    { name:"Data Types & Type Coercion", explanation:"7 primitives: number, string, boolean, undefined, null, bigint, symbol.\nObject types: Array, Object, Function.\n\n'5' == 5 // true\n'5' === 5 // false (Always use ===)" }
  ]},
  { title:"Control Flow & Functions", icon:"🔀", concepts:[
    { name:"Conditionals & Loops", explanation:"if (score >= 90) { ... } else { ... }\n\nfor (let i=0; i<5; i++) console.log(i);\nfor (const x of arr) console.log(x);" },
    { name:"Functions & Arrow Syntax", explanation:"// Declaration\nfunction add(a, b) { return a + b; }\n\n// Arrow (no own 'this')\nconst multiply = (a, b) => a * b;" }
  ]},
  { title:"Arrays & Objects", icon:"📦", concepts:[
    { name:"Array Methods", explanation:"const nums = [1, 2, 3];\nnums.map(x => x * 2); // [2, 4, 6]\nnums.filter(x => x > 1); // [2, 3]" },
    { name:"Object Destructuring", explanation:"const user = { name: 'Ravi', age: 25 };\nconst { name, age } = user;" }
  ]}
]};

const jsImplementation = { sections: [
  { title:"ES6+ Classes & Async", icon:"🔬", concepts:[
    { name:"Classes & Inheritance", explanation:"class Animal {\n  constructor(name) { this.name = name; }\n}\nclass Dog extends Animal {\n  speak() { return 'Woof!'; }\n}" },
    { name:"Promises & Async/Await", explanation:"const wait = ms => new Promise(r => setTimeout(r, ms));\nasync function run() {\n  await wait(1000);\n  console.log('Done');\n}" }
  ]},
  { title:"DOM Manipulation", icon:"🌐", concepts:[
    { name:"Selecting & Modifying Elements", explanation:"const el = document.querySelector('.btn');\nel.textContent = 'Click me';\nel.style.color = 'blue';" },
    { name:"Creating Elements", explanation:"const div = document.createElement('div');\ndocument.body.appendChild(div);" }
  ]},
  { title:"Events & Fetch API", icon:"📡", concepts:[
    { name:"Event Handling", explanation:"btn.addEventListener('click', (e) => {\n  console.log('Clicked!');\n});" },
    { name:"Fetch API", explanation:"const res = await fetch('https://api.example.com/data');\nconst data = await res.json();" }
  ]},
  { title:"Advanced Browser APIs", icon:"🎨", concepts:[
    { name:"Canvas & Graphics", explanation:"const ctx = canvas.getContext('2d');\nctx.fillRect(0, 0, 100, 100);" },
    { name:"Observers", explanation:"const obs = new IntersectionObserver(entries => { ... });\nobs.observe(el);" }
  ]}
]};

const jsAdvanced = { sections: [
  { title:"Event Loop & Concurrency", icon:"⚡", concepts:[
    { name:"Event Loop & Microtasks", explanation:"JS is single-threaded. Microtasks (Promises) run before Macrotasks (setTimeout)." },
    { name:"Web Workers", explanation:"Run code on a background thread.\nconst worker = new Worker('task.js');" }
  ]},
  { title:"Error Handling & Storage", icon:"💾", concepts:[
    { name:"Error Handling", explanation:"try { ... } catch (err) { ... } finally { ... }" },
    { name:"Local & Session Storage", explanation:"localStorage.setItem('key', 'value');" }
  ]},
  { title:"Functional Programming", icon:"🧩", concepts:[
    { name:"Pure Functions & Immutability", explanation:"Avoid side effects. Use spread for updates: { ...obj, key: 'new' }." },
    { name:"Currying & Composition", explanation:"const add = a => b => a + b;\nconst compose = (...fns) => x => fns.reduceRight((v, f) => f(v), x);" }
  ]},
  { title:"Design Patterns", icon:"🏛️", concepts:[
    { name:"Module & Observer Patterns", explanation:"Encapsulate logic. Use pub-sub for decoupled communication." },
    { name:"Singleton Pattern", explanation:"Ensure only one instance of a class exists." }
  ]},
  { title:"Testing & Tooling", icon:"🛠️", concepts:[
    { name:"Unit Testing with Jest", explanation:"expect(add(1, 2)).toBe(3);" },
    { name:"Build Tools (Vite/Webpack)", explanation:"Bundling and hot module replacement." }
  ]}
]};

async function seedTopic(topicId,content,label) {
  const json=JSON.stringify(content);
  const ex=await pool.query(`SELECT id FROM content WHERE topic_id=$1 AND material_type='explanation'`,[topicId]);
  if(ex.rows.length>0) {
    await pool.query(`UPDATE content SET content=$1 WHERE topic_id=$2 AND material_type='explanation'`,[json,topicId]);
    console.log(`  ✅ Updated ${topicId} (${label})`);
  } else {
    await pool.query(`INSERT INTO content(topic_id,material_type,content)VALUES($1,'explanation',$2)`,[topicId,json]);
    console.log(`  ✅ Inserted ${topicId} (${label})`);
  }
}

async function main() {
  try {
    await seedTopic(416,jsFoundations,   'JS Foundations');
    await seedTopic(417,jsImplementation,'Core JS Implementation');
    await seedTopic(418,jsAdvanced,      'Advanced JS Architecture');
    console.log('\n🟡 JavaScript domain seeded!');
  } catch(e) { console.error('❌',e.message); }
  finally { await pool.end(); }
}
main();
