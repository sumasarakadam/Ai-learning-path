const http = require('http');

// This is the quiz data we want to send to the server
const quizzesToInsert = [
  {
    topic_id: 1, // Make sure a topic with ID 1 exists in your database!
    question: "What is Artificial Intelligence?",
    options: {
      "A": "A type of machine learning",
      "B": "Simulation of human intelligence by machines",
      "C": "A new programming language"
    },
    correct_answer: "B",
    explanation: "AI is the simulation of human intelligence processes by machines, especially computer systems.",
    difficulty: "easy"
  },
  {
    topic_id: 1,
    question: "Which of the following is a subfield of AI?",
    options: {
      "A": "Machine Learning",
      "B": "Web Development",
      "C": "Database Management"
    },
    correct_answer: "A",
    explanation: "Machine Learning is a subset of AI that focuses on building systems that learn from data.",
    difficulty: "easy"
  },
  {
    topic_id: 1,
    question: "What does NLP stand for in AI?",
    options: {
      "A": "Natural Language Processing",
      "B": "New Learning Protocol",
      "C": "Neural Logic Programming"
    },
    correct_answer: "A",
    explanation: "NLP stands for Natural Language Processing, which helps computers understand human language.",
    difficulty: "medium"
  }
];

const data = JSON.stringify(quizzesToInsert);

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/quizzes',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log("Sending POST request to http://localhost:5000/api/quizzes...");

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  let responseData = '';

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    console.log("Response from server:");
    console.log(JSON.parse(responseData));
  });
});

req.on('error', (error) => {
  console.error("Error connecting to server:", error.message);
  console.log('Is your server running (npm run dev)?');
});

// Write data to request body
req.write(data);
req.end();
