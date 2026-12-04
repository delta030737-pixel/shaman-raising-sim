// Runs the automated game tests (engine checklist + a quick balance smoke test). Exits non-zero on failure.
import { execFileSync } from 'node:child_process';
const run = (args) => execFileSync(process.execPath, args, { stdio: 'inherit' });
run(['tests/qa.js']);
run(['tests/sim.js', '1']);
console.log('All tests passed.');
