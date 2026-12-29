import process from 'node:process';
import { add, subtract } from './core.js';

const usage = 'Usage: node dist/cli.js <add|subtract> <a> <b>';
const args = process.argv.slice(2);
const [operation, first, second] = args;

if (args.length === 1 && (operation === '--help' || operation === '-h')) {
  console.log(usage);
} else if (
  args.length !== 3 ||
  (operation !== 'add' && operation !== 'subtract') ||
  first === undefined || second === undefined
) {
  console.error(usage);
  process.exitCode = 1;
} else {
  // Blank arguments are not numbers, even though Number('') returns zero.
  const a = first.trim() === '' ? NaN : Number(first);
  const b = second.trim() === '' ? NaN : Number(second);

  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    console.error('Both operands must be finite numbers.');
    process.exitCode = 1;
  } else {
    console.log(operation === 'add' ? add(a, b) : subtract(a, b));
  }
}
