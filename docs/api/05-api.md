# 5. Call the core over HTTP

The API parses query parameters or JSON, calls the same core as the CLI, and returns JSON. The server also serves the calculator page used in the next lesson.

Start the server from the built checkout:

~~~bash
node dist/api.js
~~~

If port 3000 is occupied, start it with `PORT=3001 node dist/api.js` and use port 3001 throughout.

## List operations and calculate with GET

From a second terminal:

~~~bash
curl -sS http://127.0.0.1:3000/operations
curl -sS 'http://127.0.0.1:3000/calculate?op=subtract&a=10&b=2.5'
~~~

The catalog lists operations with argument shapes and examples. The calculation returns `{"result":7.5}`. You can paste the URL into a browser without the quotes. In a shell, keep the quotes so it doesn't interpret the ampersands.

## Send an argument array with POST

~~~bash
curl -sS http://127.0.0.1:3000/calculate \
  -H 'Content-Type: application/json' \
  --data '{"op":"dot","args":[[1,2],[3,4]]}'
~~~

The response is `{"result":11}`. Use `args` for different argument counts or vectors. GET can also take a URL-encoded JSON array as `args`. POST still accepts the two-number format `{"op":"add","a":7,"b":2}`.

Invalid arguments return `400`; an operation rule such as division by zero returns `422`. HTTP parsing and status codes belong to the API; the operation rules belong to the core.

Keep the server running for the next two lessons. Stop it with **Ctrl+C** when finished.

[Previous: Use the core from the terminal](../cli/04-cli.md) · [Next: Compare the browser modes](../web/06-web.md) · [TypeScript track](../typescript/index.md)
