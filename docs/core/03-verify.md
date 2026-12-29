# 3. Compile and test the core

From the project directory, compile the TypeScript and run assertions against the generated ES module. The `&&` prevents tests from running against an old build if compilation fails.

~~~bash
cd ~/GitHub/modular
npx tsc && node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { add, subtract } from './dist/core.js';

assert.equal(add(7, 2), 9);
assert.equal(add(-1.5, 2), 0.5);
assert.equal(subtract(7, 2), 5);
assert.equal(subtract(2, 7), -5);
assert.throws(() => add(Infinity, 1), RangeError);
assert.throws(() => subtract(1, NaN), RangeError);

console.log('All core checks passed.');
JS
~~~

If every check passes, you will see **All core checks passed.** If one fails, Node reports the failing assertion. The reversed subtraction confirms that operand order matters; the last two checks verify that incorrect operands are rejected.

The core is now ready for the next lesson: a CLI that imports these functions rather than reimplementing them.

[Tutorial index](../index.md)
