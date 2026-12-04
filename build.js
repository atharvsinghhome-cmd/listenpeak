// Simple build script
const { execSync } = require('child_process');
try {
  const result = execSync('next build', {
    cwd: 'C:\\Users\\Microsoft\\listenpeak',
    stdio: 'pipe'
  });
  console.log('Build successful');
  process.exit(0);
} catch (e) {
  console.error('Build failed:', e.message);
  process.exit(1);
}