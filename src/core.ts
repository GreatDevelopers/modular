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
