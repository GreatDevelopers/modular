# 4. Use the core from the terminal

The CLI reads the generated catalog for operation names and help. It parses terminal arguments, calls the core, and prints the result. No server is needed.

From the built checkout:

~~~bash
node dist/cli.js help
node dist/cli.js help divide
node dist/cli.js subtract 7 2
node dist/cli.js dot '[1,2]' '[3,4]'
~~~

The first command lists the available operations. The second shows division's arguments and an example. The calculations print **5** and **11**. Quote vector arguments so the shell passes each JSON array as one argument.

Try `node dist/cli.js divide 2 0`. The core rejects the divisor; the CLI prints the error with division help and exits with a nonzero status.

[Previous: Verify the core](../core/03-verify.md) · [Next: Call the core over HTTP](../api/05-api.md) · [TypeScript track](../typescript/index.md)
