// Auto recap script for LISTEN PEAK
const fs = require('fs');
const path = require('path');

const projectDir = 'C:\\\\Users\\\\Microsoft\\\\listenpeak';
let output = '=== LISTEN PEAK STATUS RECAP ===\n';
output += 'Time: ' + new Date().toLocaleTimeString() + '\n';

// Check key files
const keyFiles = [
  'package.json',
  'listenpeak.db', 
  'src/app/home/page.tsx',
  'src/lib/db.ts',
  'src/lib/auth.ts',
  'src/lib/seed.ts'
];

output += '\nKey Project Files:\n';
keyFiles.forEach(file => {
  const exists = fs.existsSync(path.join(projectDir, file));
  output += '  ' + file + ': ' + (exists ? '✅' : '❌') + '\n';
});

// Check directories
const dirs = ['src', 'src/app', 'src/components', 'src/lib', 'src/styles'];
output += '\nKey Directories:\n';
dirs.forEach(dir => {
  const fullPath = path.join(projectDir, dir);
  const exists = fs.existsSync(fullPath);
  output += '  ' + dir + ' dir: ' + (exists ? '✅' : '❌') + '\n';
});

// Check database tables using simple file checks
output += '\nDatabase Status:\n';
const dbExists = fs.existsSync(path.join(projectDir, 'listenpeak.db'));
output += '  listenpeak.db: ' + (dbExists ? '✅ Exist (' + fs.statSync(path.join(projectDir, 'listenpeak.db')).size + ' bytes)' : '❌ Missing') + '\n';

// Check npm packages
try {
  const pkj = JSON.parse(fs.readFileSync(path.join(projectDir, 'package.json'), 'utf8'));
  output += '\nProject Info:\n';
  output += '  Name: ' + pkj.name + '\n';
  output += '  Version: ' + pkj.version + '\n';
  output += '  React: ' + (pkj.dependencies ? pkj.dependencies.react : 'not installed') + '\n';
  output += '  Next: ' + (pkj.dependencies ? pkj.dependencies.next : 'not installed') + '\n';
} catch (e) {
  output += '\nError reading package.json: ' + e.message + '\n';
}

output += '\n=== END RECAP ===\n';
console.log(output);