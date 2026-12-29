# 8. Add operations without rebuilding

In the first version, the CLI, API, and web page each listed Add and Subtract. Now they discover the public operations in [the runtime registry](../../core/operations.mjs). Build the TypeScript interfaces once with `npx tsc`; edits to the registry do not need another build.

## Try the same operation in different interfaces

~~~bash
node dist/cli.js help
node dist/cli.js help divide
node dist/cli.js divide 10 2.5
node dist/cli.js divide 10 0
node dist/cli.js dot '[1,2]' '[3,4]'
~~~

Division returns **4**, division by zero prints an error with help, and the dot product returns **11**.

With `node dist/api.js` running, open:

- [Local calculator](http://127.0.0.1:3000/): the browser runs the runtime core and can work offline.
- [API calculator](http://127.0.0.1:3000/?mode=api): the browser fetches the operation list and sends calculations to the server. Reload the page to refresh the list.
- [Operation catalog](http://127.0.0.1:3000/operations): JSON descriptions without the operation implementations.

The existing numeric GET and POST formats are still accepted. For an operation with vectors or a different argument count, send an `args` array:

~~~bash
curl -sS http://127.0.0.1:3000/calculate \
  -H 'Content-Type: application/json' \
  --data '{"op":"dot","args":[[1,2],[3,4]]}'
~~~

You can also pass a URL-encoded JSON array as `args` on GET. Unknown operations return the catalog; known operations with invalid input return the error and that operation's help.

## Add a new operation in the core only

Add this entry inside the exported `operations` array in [the registry](../../core/operations.mjs):

~~~javascript
{
  id: 'double', label: 'Double', description: 'Multiplies one number by two.',
  inputs: [{ name: 'value', kind: 'number' }],
  output: 'number', example: [3], run: (value) => value * 2,
},
~~~

Use a unique ID. Each entry describes its arguments and result as either a finite number or a vector (an array of finite numbers). The core checks the declared shapes. To reject a calculation for an operation-specific reason, throw a `RangeError` with a useful message. Keep this module trusted and browser-compatible: everything you register is public, and the API loads it as a standalone module.

After saving, run `node dist/cli.js double 3` or send a POST body of `{"op":"double","args":[3]}` to the already-running API. Both return **6**, without rebuilding or restarting. Reload the API web GUI to see **Double**. An existing offline PWA keeps its current snapshot until it goes online, caches the new version, and offers **Update available**. Click that button to reload and use the new core.

[Previous: Install TinyCalc and use it offline](../web/07-pwa.md) · [Tutorial index](../index.md)
