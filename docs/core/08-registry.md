# 8. Add one operation file, then rebuild

TinyCalc discovers TypeScript operations at **build time**. The builder finds operation files, generates imports in a stable order, and checks operation IDs, metadata, and examples. The CLI, API, and browser all use the generated catalog. There is no runtime directory scan and no registry to edit by hand.

## Project layout

- Core source (`src/core/`): the common contract, evaluator, and one file per operation. The build writes an ignored catalog here for TypeScript to compile.
- [Interfaces](../../src/): CLI, API, browser, and service-worker TypeScript.
- [Web assets](../../web/): HTML, CSS, icons, and the installation manifest.
- Build script (`scripts/build.ts`): discovers operations and generates a fresh release in `dist/`, including the versioned offline asset list. Build output is not committed.

We author `.ts` files. The build emits `.js` modules for Node and the browser. The TypeScript source is the source of truth for both implementation and types.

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

Use a unique ID and declare each input and the output as a finite number or a vector of finite numbers. Use an example that succeeds. If an operation has its own restriction, throw a `RangeError` with a useful message, like division (`src/core/operations/divide.ts`) does for a zero divisor. Keep these modules browser-compatible and put reusable dependencies inside the core. Everything registered here is public.

## Verify discovery and removal

1. Run `npm run build`, then `node dist/cli.js help double` and `node dist/cli.js double 3`. The result is **6**.
2. Start or restart the server with `node dist/api.js`. Check [the API catalog](http://127.0.0.1:3000/operations) for **Double**. The API accepts `{"op":"double","args":[3]}` in a POST.
3. Open the [local GUI](http://127.0.0.1:3000/) and the [API GUI](http://127.0.0.1:3000/?mode=api). Select **Double**, enter **3**, and calculate. The API GUI reads the server catalog; the local GUI uses the browser's copy of the compiled core.
4. Switch offline and verify that **Double** still works in the local GUI or installed PWA. Restore connectivity afterward.
5. Remove only the example operation file, rebuild, and restart the server. Check that it disappears from CLI help, the API catalog, and both GUI modes after refreshing or accepting the update.

No other source file changes when an operation is added or removed. The build is necessary: it creates the new catalog and a complete release, and an already-running API serves the release it started with.

**Conclusion:** The same TypeScript operation definition drives the CLI help, API catalog, and browser form. A rebuild and server restart publish a new release; the local PWA applies it as an update.

[Previous: Install TinyCalc and use it offline](../web/07-pwa.md) · [TypeScript track](../typescript/index.md)
