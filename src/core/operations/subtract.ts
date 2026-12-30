import { defineOperation } from '../contract.js';

export default defineOperation({
  id: 'subtract',
  label: 'Subtract',
  description: 'Subtracts the second number from the first.',
  inputs: [{ name: 'a', kind: 'number' }, { name: 'b', kind: 'number' }],
  output: 'number',
  example: [10, 2.5],
  run: (a, b) => a - b,
});
