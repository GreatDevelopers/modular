import { defineOperation } from '../contract.js';

export default defineOperation({
  id: 'divide',
  label: 'Divide',
  description: 'Divides two numbers. The divisor must not be zero.',
  inputs: [{ name: 'dividend', kind: 'number' }, { name: 'divisor', kind: 'number' }],
  output: 'number',
  example: [10, 2.5],
  run(a, b) {
    if (b === 0) throw new RangeError('Cannot divide by zero.');
    return a / b;
  },
});
