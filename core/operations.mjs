export function add(a, b) {
  requireFiniteOperands(a, b);
  return a + b;
}

export function subtract(a, b) {
  requireFiniteOperands(a, b);
  return a - b;
}

function requireFiniteOperands(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new RangeError('Both operands must be finite numbers.');
  }
}

function divide(a, b) {
  if (b === 0) throw new RangeError('Cannot divide by zero.');
  return a / b;
}

function dot(a, b) {
  if (a.length !== b.length) throw new RangeError('Vectors must have the same length.');
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

// Register only operations that should be public in every interface.
export const operations = [
  {
    id: 'add', label: 'Add', description: 'Adds two numbers.',
    inputs: [{ name: 'a', kind: 'number' }, { name: 'b', kind: 'number' }],
    output: 'number', example: [7, 2], run: add,
  },
  {
    id: 'subtract', label: 'Subtract', description: 'Subtracts the second number from the first.',
    inputs: [{ name: 'a', kind: 'number' }, { name: 'b', kind: 'number' }],
    output: 'number', example: [10, 2.5], run: subtract,
  },
  {
    id: 'divide', label: 'Divide', description: 'Divides two numbers. The divisor must not be zero.',
    inputs: [{ name: 'dividend', kind: 'number' }, { name: 'divisor', kind: 'number' }],
    output: 'number', example: [10, 2.5], run: divide,
  },
  {
    id: 'dot', label: 'Dot product', description: 'Multiplies corresponding entries of equal-length vectors and sums them.',
    inputs: [{ name: 'first vector', kind: 'vector' }, { name: 'second vector', kind: 'vector' }],
    output: 'number', example: [[1, 2], [3, 4]], run: dot,
  },
];

function matches(value, kind) {
  return kind === 'number'
    ? Number.isFinite(value)
    : Array.isArray(value) && value.every(Number.isFinite);
}

export function evaluate(operation, args) {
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
