import { operations } from './core/catalog.generated.js';
import type { OperationInfo, Value } from './core/contract.js';
import { evaluate } from './core/evaluate.js';

export interface LocalCalculator {
  catalog: readonly OperationInfo[];
  calculate(id: string, args: unknown[]): { result: Value } | { error: string };
}

export async function loadLocal(): Promise<LocalCalculator> {
  return {
    catalog: operations,
    calculate(id, args) {
      const operation = operations.find((entry) => entry.id === id);
      return operation ? evaluate(operation, args) : { error: 'Unknown operation.' };
    },
  };
}
