import type { Kind, Operation, Value } from './contract.js';

type Outcome = { result: Value } | { error: string; kind: 'input' | 'operation' };

function matches(value: unknown, kind: Kind): value is Value {
  return kind === 'number'
    ? typeof value === 'number' && Number.isFinite(value)
    : Array.isArray(value) && value.every(Number.isFinite);
}

export function evaluate(operation: Operation, args: unknown): Outcome {
  if (!Array.isArray(args) || args.length !== operation.inputs.length) {
    return { error: 'Expected ' + operation.inputs.length + ' arguments.', kind: 'input' };
  }

  for (const [index, input] of operation.inputs.entries()) {
    if (!matches(args[index], input.kind)) {
      const expected = input.kind === 'number' ? 'a finite number' : 'an array of finite numbers';
      return { error: input.name + ' must be ' + expected + '.', kind: 'input' };
    }
  }

  try {
    const result = operation.run(...args);
    if (!matches(result, operation.output)) {
      return { error: 'Result is not a finite ' + operation.output + '.', kind: 'operation' };
    }
    return { result };
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return { error: error.message, kind: 'operation' };
  }
}
