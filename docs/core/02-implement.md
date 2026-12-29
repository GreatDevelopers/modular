# 2. Build the arithmetic core

Create [src/core.ts](../../src/core.ts) if it does not already exist:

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
