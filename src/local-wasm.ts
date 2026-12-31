import type { LocalCalculator } from './local.js';

interface WasmModule {
  HEAPU8: Uint8Array;
  _malloc(size: number): number;
  _free(pointer: number): void;
  cwrap(name: 'tinycalc_catalog', result: 'string', args: []): () => string;
  cwrap(name: 'tinycalc_calculate', result: 'string', args: ['number']): (pointer: number) => string;
}

export async function loadLocal(): Promise<LocalCalculator> {
  // The C++ release supplies the Emscripten loader and its matching binary.
  const loader = './tinycalc.mjs';
  const { default: createModule } = await import(loader) as {
    default: () => Promise<WasmModule>;
  };
  const wasm = await createModule();
  const catalog = wasm.cwrap('tinycalc_catalog', 'string', []);
  const calculate = wasm.cwrap('tinycalc_calculate', 'string', ['number']);
  const encoder = new TextEncoder();
  return {
    catalog: JSON.parse(catalog()) as LocalCalculator['catalog'],
    calculate(id, args) {
      const bytes = encoder.encode(JSON.stringify({ op: id, args }));
      // Use the heap so larger vectors do not exhaust the Wasm stack.
      const pointer = wasm._malloc(bytes.length + 1);
      if (!pointer) return { error: 'Not enough memory for the calculation.' };
      try {
        wasm.HEAPU8.set(bytes, pointer);
        wasm.HEAPU8[pointer + bytes.length] = 0;
        return JSON.parse(calculate(pointer)) as ReturnType<LocalCalculator['calculate']>;
      } finally {
        wasm._free(pointer);
      }
    },
  };
}
