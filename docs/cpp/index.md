# C++ track

Start here if you know C++. You will build the CLI and HTTP server natively, then compile the **same core** to WebAssembly for local browser calculation. You do not need the TypeScript tutorial. Node.js and Emscripten are only needed for the optional browser build.

## Project layout

- `cpp/core/`: operation contract, evaluator, and catalog template.
- `cpp/core/operations/`: one C++ source file per operation.
- `cpp/cli/` and `cpp/api/`: native user interfaces.
- `cpp/common/`: JSON translation shared by the adapters.
- `cpp/wasm/`: the bridge that lets the browser call the C++ core.
- `cpp/tests/`: core tests. The root CMake configuration delegates the native build to `cpp/`.

The HTML form and service worker are shared with the other browser implementation. You will not edit them to add a C++ operation.

## Lessons

1. [Install tools and build the native programs](01-native.md).
2. [Inspect and test the C++ core](02-core.md).
3. [Call the native API and build the browser release](03-web.md).
4. [Add and remove an operation, then check every interface](04-operation.md).

[Tutorial home](../index.md)
