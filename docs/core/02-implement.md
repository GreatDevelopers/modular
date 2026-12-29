# 2. Build the arithmetic core

This is the first version of the core. If following the tutorial from scratch, start with the code below. In the finished project, [src/core.ts](../../src/core.ts) re-exports these functions from the [runtime registry](../../core/operations.mjs), introduced in [lesson 8](08-registry.md).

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
