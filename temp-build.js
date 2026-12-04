// Use npm run build via spawn
const { spawn } = require('child_process');
const child = spawn('cmd', ['/c', 'npm', 'run', 'build'], {
  cwd: 'C:\\Users\\Microsoft\\listenpeak',
  stdio: 'pipe'
});

let output = '';
let error = '';

child.stdout.on('data', (data) => {
  output += data.toString();
});

child.stderr.on('data', (data) => {
  error += data.toString();
});

child.on('close', (code) => {
  if (code === 0) {
    console.log('BUILD SUCCESSFUL');
    console.log(output);
    process.exit(0);
  } else {
    console.log('BUILD FAILED');
    console.log('Error:', error);
    console.log('Output:', output);
    process.exit(1);
  }
});

child.on('error', (err) => {
  console.log('Spawn error:', err.message);
  process.exit(1);
});