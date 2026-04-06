import fs from 'fs';
import path from 'path';

const dir = './quiz_ques';
const files = ['js_quiz.json', 'ml_quiz.json'];

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const domainMatch = content.match(/"domain":\s*"(.*?)"/);
  const domainName = domainMatch ? domainMatch[1] : file.replace('_quiz.json', '').toUpperCase();

  // Unified regex to find the question objects
  const qRegex = /\{\s*"question":.*?"explanation":\s*".*?"\s*\}/gs;
  const matches = content.match(qRegex);

  if (!matches) {
    console.error(`No questions found in ${file}`);
    return;
  }

  const questions = [];
  matches.forEach(m => {
    try {
      questions.push(JSON.parse(m));
    } catch (e) {
      // Try to fix trailing commas or minor issues
      try {
          const fixed = m.replace(/,\s*}/g, '}').replace(/,\s*]/g, ']');
          questions.push(JSON.parse(fixed));
      } catch (e2) {}
    }
  });

  // Re-categorize into phases
  const phases = { easy: [], medium: [], hard: [] };
  // Since the original file had phases, we might have lost the mapping in the regex.
  // For simplicity during rescue, we'll keep them in 'medium' or try to guess.
  // Actually, searching for the phases markers is better.
  
  const easyStart = content.indexOf('"easy"');
  const mediumStart = content.indexOf('"medium"');
  const hardStart = content.indexOf('"hard"');

  questions.forEach(q => {
    const pos = content.indexOf(q.question);
    if (hardStart !== -1 && pos > hardStart) phases.hard.push(q);
    else if (mediumStart !== -1 && pos > mediumStart) phases.medium.push(q);
    else phases.easy.push(q);
  });

  const finalJson = {
    domain: domainName,
    phases: phases
  };

  fs.writeFileSync(filePath, JSON.stringify(finalJson, null, 2) + '\n');
  console.log(`Rescued ${questions.length} questions for ${file}`);
});
