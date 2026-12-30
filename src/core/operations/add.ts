import { defineOperation } from '../contract.js';

export default defineOperation({
  id: 'add',
  label: 'Add',
  description: 'Adds two numbers.',
  inputs: [{ name: 'a', kind: 'number' }, { name: 'b', kind: 'number' }],
  output: 'number',
  example: [7, 2],
  run: (a, b) => a + b,
});
