import fs from 'fs';
import path from 'path';

const dir = './quiz_ques';
const files = ['js_quiz.json', 'ml_quiz.json'];

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  const content = fs.readFileSync(filePath, 'utf-8');
  let firstOpen = content.indexOf('{');
  if (firstOpen === -1) return;

  let stack = 0;
  let fixed = false;

  for (let i = firstOpen; i < content.length; i++) {
    if (content[i] === '{') stack++;
    else if (content[i] === '}') stack--;

    if (stack === 0) {
      const candidate = content.substring(firstOpen, i + 1);
      try {
        JSON.parse(candidate);
        fs.writeFileSync(filePath, candidate + '\n');
        console.log(`Successfully fixed ${file}`);
        fixed = true;
        break;
      } catch (e) {
        // Continue searching
      }
    }
  }
  
  if (!fixed) console.error(`Failed to fix ${file}`);
});
