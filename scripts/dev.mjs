// npm run dev: the answer API on :3070 and the panel on http://localhost:5173 (Ctrl+C stops both).
import { spawn } from 'node:child_process';

const run = (cmd, args) => spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
const procs = [run('npx', ['tsx', 'src/server/app.ts']), run('npx', ['vite'])];
const stop = (code = 0) => { for (const p of procs) p.kill(); process.exit(code); };
// If the API stops (port 3070 in use, a crash), stop the panel too: otherwise every /api/ call is a silent 502.
procs[0].on('exit', (code) => {
  console.error(`\nThe answer API on :3070 stopped (exit ${code}). Is port 3070 in use? Try: lsof -i :3070`);
  stop(1);
});
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
