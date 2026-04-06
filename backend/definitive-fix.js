import fs from 'fs';
import path from 'path';

const dir = './quiz_ques';
const files = ['js_quiz.json', 'ml_quiz.json'];

files.forEach(file => {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return;
  
  const content = fs.readFileSync(filePath, 'utf-8');
  let firstOpen = content.indexOf('{');
  let lastClose = content.lastIndexOf('}');
  
  if (firstOpen !== -1 && lastClose !== -1) {
    const candidate = content.substring(firstOpen, lastClose + 1);
    try {
      const data = JSON.parse(candidate);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
      console.log(`Cleanly fixed ${file}`);
    } catch (e) {
      console.error(`Failed to parse ${file}: ${e.message}`);
      // Try to find a partial valid JSON by backtracking the closing brace
      let currentEnd = lastClose;
      let success = false;
      while (currentEnd > firstOpen) {
          try {
              const sub = content.substring(firstOpen, currentEnd + 1);
              JSON.parse(sub);
              fs.writeFileSync(filePath, JSON.stringify(JSON.parse(sub), null, 2) + '\n');
              console.log(`Recovered partial JSON for ${file}`);
              success = true;
              break;
          } catch (e2) {
              currentEnd = content.lastIndexOf('}', currentEnd - 1);
          }
      }
      if (!success) console.error(`Total failure for ${file}`);
    }
  }
});
