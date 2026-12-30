import process from 'node:process';
import { operations } from './core/catalog.generated.js';
import type { OperationInfo } from './core/contract.js';
import { evaluate } from './core/evaluate.js';

const command = 'node dist/cli.js';
const [name, ...values] = process.argv.slice(2);

function help(operation?: OperationInfo): string {
  if (!operation) {
    return 'Usage: ' + command + ' <operation> <arguments...>\n' +
      'Operations: ' + operations.map(({ id }) => id).join(', ') + '\n' +
      'For details: ' + command + ' help <operation>';
  }

  const inputs = operation.inputs.map(({ name, kind }) => '<' + name + ': ' + kind + '>').join(' ');
  const example = operation.example.map((value) =>
    Array.isArray(value) ? "'" + JSON.stringify(value) + "'" : String(value)).join(' ');
  return operation.label + ': ' + operation.description + '\n' +
    'Usage: ' + command + ' ' + operation.id + ' ' + inputs + '\n' +
    'Example: ' + command + ' ' + operation.id + ' ' + example;
}

function fail(message: string, operation?: OperationInfo): void {
  console.error(message + '\n' + help(operation));
  process.exitCode = 1;
}

if (name === undefined || name === 'help' || name === '--help' || name === '-h') {
  const [topic] = values;
  const operation = operations.find(({ id }) => id === topic);
  if (values.length > 1 || (topic !== undefined && !operation)) {
    fail('Expected help or help <known operation>.');
  } else {
    console.log(help(operation));
  }
} else {
  const operation = operations.find(({ id }) => id === name);
  if (!operation) {
    fail('Unknown operation: ' + name);
  } else {
    const args = values.map((value, index) => {
      if (operation.inputs[index]?.kind !== 'vector') {
        return value.trim() === '' ? NaN : Number(value);
      }
      try {
        return JSON.parse(value) as unknown;
      } catch {
        return undefined;
      }
    });
    const outcome = evaluate(operation, args);
    if ('error' in outcome) {
      fail(outcome.error, operation);
    } else {
      console.log(JSON.stringify(outcome.result));
    }
  }
}
