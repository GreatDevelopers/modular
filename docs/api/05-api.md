# 5. Call the core over HTTP

The [API](../../src/api.ts) uses Node's built-in HTTP server. It reads query parameters or a JSON body, calls the same core as the CLI, and sends a JSON response. The CLI still runs locally; curl is a separate terminal program that makes the HTTP request.

## Start the server

From the project directory in Ubuntu, run:

~~~bash
npm run build && node dist/api.js
~~~

If port 3000 is in use, start the server with PORT=3001 node dist/api.js and use port 3001 in the URLs below.

## Try GET in a browser

Paste this URL into the browser address bar:

~~~text
http://127.0.0.1:3000/calculate?op=subtract&a=10&b=2.5
~~~

The response is `{"result":7.5}`. GET reads each operand from the query string; POST reads the operands from a JSON body. Both call the same core. Use GET for this read-only calculation when a copyable URL is useful; do not put sensitive inputs in URLs.

## Send POST from a second terminal

~~~bash
curl -sS http://127.0.0.1:3000/calculate \
  -H 'Content-Type: application/json' \
  --data '{"op":"subtract","a":7,"b":2}'
~~~

The response is `{"result":5}`. Change `op` to `add` to get `{"result":9}`. Use `curl -i` instead of `curl -sS` to see the HTTP status and headers.

For POST, send two JSON numbers, not quoted strings. Invalid inputs return `400`; an unknown route returns `404`; using the wrong method on the endpoint returns `405`. The server also rejects bodies larger than 4 KiB and results that cannot be represented as finite numbers in JSON.

For the operation catalog and the generalized argument array, see [adding operations with one file and a build](../core/08-registry.md).

Stop the server with **Ctrl+C**. Notice the boundary: HTTP parsing and status codes belong to the API; addition and subtraction stay in the core.

[Previous: Use the core from the terminal](../cli/04-cli.md) · [Tutorial index](../index.md)

