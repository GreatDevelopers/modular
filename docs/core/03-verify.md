# 3. Verify the core independently

From the project root, verify the compiled evaluator. If you have changed source files since setup, run `npm run build` first. No server or browser is needed.

~~~bash
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { operations } from './dist/core/catalog.generated.js';
import { evaluate } from './dist/core/evaluate.js';

function run(id, args) {
  const operation = operations.find((entry) => entry.id === id);
  assert.ok(operation, 'Missing operation: ' + id);
  return evaluate(operation, args);
}

assert.deepEqual(run('add', [7, 2]), { result: 9 });
assert.deepEqual(run('add', [-1.5, 2]), { result: 0.5 });
assert.deepEqual(run('subtract', [7, 2]), { result: 5 });
assert.deepEqual(run('subtract', [2, 7]), { result: -5 });
assert.equal(run('add', [Infinity, 1]).kind, 'input');
assert.equal(run('divide', [1, 0]).kind, 'operation');
assert.deepEqual(run('dot', [[1, 2], [3, 4]]), { result: 11 });

console.log('All core checks passed.');
JS
~~~

The reversed subtraction verifies operand order. The rejected inputs distinguish a general input error from an operation-specific rule. The dot product shows that the same evaluator also checks vectors.

[Previous: Understand the arithmetic core](02-implement.md) · [Next: Use the core from the terminal](../cli/04-cli.md) · [TypeScript track](../typescript/index.md)
