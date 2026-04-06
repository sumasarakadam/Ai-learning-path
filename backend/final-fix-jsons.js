import fs from 'fs';
import path from 'path';

const dir = './quiz_ques';
const files = ['js_quiz.json', 'ml_quiz.json'];

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  const content = fs.readFileSync(filePath, 'utf-8');
  let openIndex = content.indexOf('{');
  if (openIndex === -1) return;

  let stack = 0;
  for (let i = openIndex; i < content.length; i++) {
    if (content[i] === '{') stack++;
    else if (content[i] === '}') stack--;

    if (stack === 0) {
      const json = content.substring(openIndex, i + 1);
      try {
        JSON.parse(json);
        fs.writeFileSync(filePath, json + '\n');
        console.log(`Successfully fixed ${file}`);
        break;
      } catch (e) {
        // Keep going
      }
    }
  }
});
