# 2. Build the arithmetic core

This historical example shows the first implementation, before interfaces shared an operation catalog. Read it to understand the boundary between arithmetic and input/output; do not create this file in the current checkout. The current core uses [one file per operation](../../src/core/operations/), a shared [evaluator](../../src/core/evaluate.ts), and a [generated catalog](08-registry.md).

~~~typescript
/** Adds two finite numbers. */
export function add(a: number, b: number): number {
  requireFiniteOperands(a, b);
  return a + b;
}

/** Subtracts the second number from the first. */
export function subtract(a: number, b: number): number {
  requireFiniteOperands(a, b);
  return a - b;
}

function requireFiniteOperands(a: number, b: number): void {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new RangeError('Both operands must be finite numbers.');
  }
}
~~~

Only `add` and `subtract` are exported. Both use the same private validation function, which rejects non-finite operands such as `NaN` and `Infinity`. TypeScript checks types at compile time; the validation still matters when compiled JavaScript runs.

Notice what is missing: no command-line arguments, JSON, browser events, or printed output. Each future interface will convert its input into numbers before calling the core. Keeping those concerns separate lets us test the math without running any interface.

[Next: Compile and test](03-verify.md) · [Tutorial index](../index.md)
