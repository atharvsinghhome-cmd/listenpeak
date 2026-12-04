// Start Next.js dev server on port 3030
const { spawn } = require('child_process');
const devServer = spawn('cmd', ['/c', 'set', 'PORT=3030', '&&', 'npm', 'run', 'dev'], {
  cwd: 'C:\\Users\\Microsoft\\listenpeak',
  stdio: 'pipe'
});

let output = '';
let error = '';

devServer.stdout.on('data', (data) => {
  output += data.toString();
  process.stdout.write(data);
});

devServer.stderr.on('data', (data) => {
  error += data.toString();
  process.stderr.write(data);
});

devServer.on('close', (code) => {
  console.log(`\nProcess exited with code ${code}`);
  if (error) {
    console.log('Error output:', error);
  }
});