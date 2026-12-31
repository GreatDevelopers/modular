# 2. Understand the arithmetic core

Open `src/core/operations/add.ts` in your checkout. Each operation lives in its own TypeScript file and exports both the calculation and the information the interfaces need to use it:

~~~typescript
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
~~~

The ID is what the CLI and API accept. The label, input shapes, and example let the interfaces generate forms and help. The import ends in `.js` because Node and the browser load the compiled module.

The TypeScript contract checks how the operation is defined. At runtime, the shared evaluator checks actual argument counts, finite numbers, vectors, and result types. Individual operations handle their own rules: division rejects a zero divisor, and dot product requires vectors of equal length. The core knows nothing about terminal arguments, HTTP requests, or browser controls.

> **Design comparison:** The first TinyCalc also separated arithmetic from its interfaces, but each interface listed Add and Subtract separately. The generated catalog removes that duplication without moving interface code into the core.

[Previous: Set up and build](01-setup.md) · [Next: Verify the core](03-verify.md) · [TypeScript track](../typescript/index.md)
