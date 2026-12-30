# 4. Use the core from the terminal

The [CLI](../../src/cli.ts) reads an operation and two operands. It converts terminal text to numbers, then calls the core and prints the result. No server is needed.

## Compile and run in Ubuntu

~~~bash
cd ~/GitHub/modular
npm run build
node dist/cli.js add 7 2
node dist/cli.js subtract 7 2
node dist/cli.js subtract -2 7
~~~

The three commands print 9, 5, and -9. Try `node dist/cli.js --help` for usage, or `node dist/cli.js add hello 2` to see an input error. Invalid commands and operands exit with a nonzero status.

The CLI imports the generated catalog from the core. See [adding operations with one file and a build](../core/08-registry.md) for the extension workflow. The CLI handles arguments and output; the core still owns the arithmetic.

[Previous: Compile and test the core](../core/03-verify.md) · [Tutorial index](../index.md)
