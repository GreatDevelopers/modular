import { defineOperation } from '../contract.js';

export default defineOperation({
  id: 'dot',
  label: 'Dot product',
  description: 'Multiplies corresponding entries of equal-length vectors and sums them.',
  inputs: [{ name: 'first vector', kind: 'vector' }, { name: 'second vector', kind: 'vector' }],
  output: 'number',
  example: [[1, 2], [3, 4]],
  run(a, b) {
    if (a.length !== b.length) throw new RangeError('Vectors must have the same length.');
    return a.reduce((sum, value, index) => sum + value * b[index]!, 0);
  },
});
