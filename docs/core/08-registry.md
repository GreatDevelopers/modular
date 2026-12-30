# 8. Add one operation file, then rebuild

The first implementation kept separate operation lists in the CLI, API, and web GUI. The next iteration moved those lists into a shared JavaScript registry loaded at runtime. That avoided rebuilds, but updating a single file dynamically and maintaining separate type declarations made the example harder to extend cleanly.

This version discovers TypeScript operations at **build time**. The [builder](../../scripts/build.ts) finds operation files, generates ordinary imports in a stable order, and checks operation IDs, metadata, and examples. The CLI, API, and browser all use that generated catalog. The former compatibility shim and handwritten JavaScript registry and declarations have been removed; you do not need to delete anything manually.

## Project layout

- [Core source](../../src/core/): the common contract, evaluator, and one file per operation. The build writes an ignored catalog here for TypeScript to compile.
- [Interfaces](../../src/): CLI, API, browser, and service-worker TypeScript.
- [Web assets](../../web/): HTML, CSS, icons, and the installation manifest.
- [Build script](../../scripts/build.ts): discovers operations and generates a fresh release in `dist/`, including the versioned offline asset list. Build output is not committed.

We author `.ts` files. The build emits `.js` modules for Node and the browser. A `.mjs` file is explicitly a JavaScript ES module; the old `.d.mts` file described its types without implementing anything. The TypeScript source now carries those types.

## Add an operation

Create `src/core/operations/double.ts`:

~~~typescript
import { defineOperation } from '../contract.js';

export default defineOperation({
  id: 'double',
  label: 'Double',
  description: 'Multiplies one number by two.',
  inputs: [{ name: 'value', kind: 'number' }],
  output: 'number',
  example: [3],
  run: (value) => value * 2,
});
~~~

Use a unique ID and declare each input and the output as a finite number or a vector of finite numbers. Use an example that succeeds. If an operation has its own restriction, throw a `RangeError` with a useful message, like [division](../../src/core/operations/divide.ts) does for a zero divisor. Keep these modules browser-compatible and put reusable dependencies inside the core. Everything registered here is public.

## Verify discovery and removal

1. Run `npm run build`, then `node dist/cli.js help double` and `node dist/cli.js double 3`. The result is **6**.
2. Start or restart the server with `node dist/api.js`. Check [the API catalog](http://127.0.0.1:3000/operations) for **Double**. The API accepts `{"op":"double","args":[3]}` in a POST.
3. Open the [local GUI](http://127.0.0.1:3000/) and the [API GUI](http://127.0.0.1:3000/?mode=api). Select **Double**, enter **3**, and calculate. The API GUI reads the server catalog; the local GUI uses the browser's copy of the compiled core.
4. In an existing PWA, go online and accept **Update available** when it appears. Verify the operation also works after going offline.
5. Remove only the example operation file, rebuild, and restart the server. Check that it disappears from CLI help, the API catalog, and both GUI modes after refreshing or accepting the update.

No other source file changes when an operation is added or removed. The build is necessary: it creates the new catalog and a complete release, and an already-running API serves the release it started with.

[Previous: Install TinyCalc and use it offline](../web/07-pwa.md) · [Tutorial index](../index.md)
