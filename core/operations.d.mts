export type Kind = 'number' | 'vector';
export type Value = number | number[];

export interface OperationInfo {
  id: string;
  label: string;
  description: string;
  inputs: { name: string; kind: Kind }[];
  output: Kind;
  example: Value[];
}

export interface Operation extends OperationInfo {
  run: (...args: Value[]) => Value;
}

export type Outcome = { result: Value } | { error: string; kind: 'input' | 'operation' };

export const operations: Operation[];
export function evaluate(operation: Operation, args: unknown): Outcome;
export function add(a: number, b: number): number;
export function subtract(a: number, b: number): number;
