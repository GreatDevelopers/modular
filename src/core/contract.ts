export type Kind = 'number' | 'vector';
export type Value = number | number[];

interface Input {
  name: string;
  kind: Kind;
}

export interface OperationInfo {
  id: string;
  label: string;
  description: string;
  inputs: readonly Input[];
  output: Kind;
  example: readonly Value[];
}

export interface Operation extends OperationInfo {
  run: (...args: Value[]) => Value;
}

type ValueOf<K extends Kind> = K extends 'number' ? number : number[];
type Arguments<I extends readonly Input[]> = {
  -readonly [Index in keyof I]: ValueOf<I[Index]['kind']>;
};

export function defineOperation<const I extends readonly Input[], const O extends Kind>(
  operation: Omit<OperationInfo, 'inputs' | 'output' | 'example'> & {
    inputs: I;
    output: O;
    example: Arguments<I>;
    run: (...args: Arguments<I>) => ValueOf<O>;
  },
): Operation {
  // The evaluator checks the declared types before calling this function.
  return { ...operation, run: (...args) => operation.run(...(args as Arguments<I>)) };
}
