/**
 * Seed: SQL Domain — All 3 Phases (422, 423, 424)
 * Run: node seed_sql_content.js
 */
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;
const pool = new Pool({ user:process.env.DB_USER, host:process.env.DB_HOST, database:process.env.DB_NAME, password:process.env.DB_PASSWORD, port:process.env.DB_PORT });

const sqlFoundations = { sections: [
  { title:"Introduction to SQL", icon:"🗄️", concepts:[
    { name:"What is SQL & Databases", explanation:"Relational databases store data in tables. SQL is the language to query them.\n\nKey: Table, Row, Column, Primary Key, Foreign Key." },
    { name:"DDL vs DML vs DCL", explanation:"DDL: CREATE/ALTER/DROP\nDML: SELECT/INSERT/UPDATE/DELETE\nDCL: GRANT/REVOKE" }
  ]},
  { title:"Basic CRUD Operations", icon:"📝", concepts:[
    { name:"INSERT & SELECT", explanation:"INSERT INTO table (cols) VALUES (vals);\nSELECT cols FROM table WHERE cond;" },
    { name:"UPDATE & DELETE", explanation:"UPDATE table SET col=val WHERE id=1;\nDELETE FROM table WHERE id=1;" }
  ]},
  { title:"Constraints & Data Types", icon:"🛡️", concepts:[
    { name:"Integrity Constraints", explanation:"NOT NULL, UNIQUE, CHECK, DEFAULT, PRIMARY KEY, FOREIGN KEY." },
    { name:"Common Data Types", explanation:"INT, VARCHAR, TEXT, BOOLEAN, DECIMAL, TIMESTAMP, JSONB." }
  ]},
  { title:"Aggregate Functions", icon:"📊", concepts:[
    { name:"Grouping & Aggregates", explanation:"COUNT, SUM, AVG, MIN, MAX\nSELECT dept, AVG(sal) FROM emp GROUP BY dept HAVING AVG(sal) > 1000;" }
  ]}
]};

const sqlImplementation = { sections: [
  { title:"Joins & Set Operators", icon:"🔗", concepts:[
    { name:"Multi-Table Joins", explanation:"INNER, LEFT, RIGHT, FULL OUTER JOIN.\nSELECT * FROM a JOIN b ON a.id = b.a_id;" },
    { name:"UNION & INTERSECT", explanation:"Combine result sets with Set operators: UNION (distinct), UNION ALL (incl. duplicates), INTERSECT, EXCEPT." }
  ]},
  { title:"Subqueries & CTEs", icon:"💡", concepts:[
    { name:"Nested Queries", explanation:"SELECT * FROM e WHERE sal > (SELECT AVG(sal) FROM e);" },
    { name:"CTE (WITH Clauses)", explanation:"WITH top_sal AS (SELECT id FROM emp ORDER BY sal DESC LIMIT 10)\nSELECT * FROM emp WHERE id IN (SELECT id FROM top_sal);" }
  ]},
  { title:"Window Functions", icon:"🗔", concepts:[
    { name:"Analytical Queries", explanation:"ROW_NUMBER(), RANK(), DENSE_RANK()\nLAG()/LEAD() for trend analysis." }
  ]},
  { title:"Indexes & Performance", icon:"⚡", concepts:[
    { name:"Query Optimization", explanation:"CREATE INDEX idx_name ON table(col);\nUse EXPLAIN ANALYZE to find bottlenecks." }
  ]}
]};

const sqlAdvanced = { sections: [
  { title:"Transactions & ACID", icon:"🔒", concepts:[
    { name:"Concurrency Control", explanation:"ACID: Atomicity, Consistency, Isolation, Durability.\nBEGIN; ... COMMIT; / ROLLBACK;" }
  ]},
  { title:"Views & Procedures", icon:"📜", concepts:[
    { name:"Database Objects", explanation:"VIEWS: Saved queries.\nPROCEDURES: Reusable logic blocks.\nTRIGGERS: Auto-run on changes." }
  ]},
  { title:"Full Text Search & JSONB", icon:"🔍", concepts:[
    { name:"Semi-Structured Data", explanation:"Store JSON in PostgreSQL with JSONB. Query using -> and @> operators.\nUse GIN indexes for fast JSON search." },
    { name:"Full Text Search", explanation:"Convert text to tsvector for fast keyword searching with tsquery." }
  ]},
  { title:"Partitioning & Admin", icon:"🛠️", concepts:[
    { name:"Scaling & Security", explanation:"Table Partitioning splits huge tables. Use Roles/Permissions for security.\nVACUUM ANALYZE to maintain performance." }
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
    await seedTopic(422,sqlFoundations,   'SQL Foundations');
    await seedTopic(423,sqlImplementation,'Core SQL Implementation');
    await seedTopic(424,sqlAdvanced,      'Advanced SQL Architecture');
    console.log('\n🗄️ SQL domain seeded!');
  } catch(e) { console.error('❌',e.message); }
  finally { await pool.end(); }
}
main();
