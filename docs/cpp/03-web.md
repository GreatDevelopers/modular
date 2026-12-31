# 3. Run the native API and browser calculator

## Try the native API first

From the repository root, run:

~~~bash
PORT=3001 .build/cpp-native/tinycalc_api
~~~

In another terminal:

~~~bash
curl -fsS http://127.0.0.1:3001/operations
curl -fsS 'http://127.0.0.1:3001/calculate?op=subtract&a=10&b=2.5'
curl -fsS http://127.0.0.1:3001/calculate \
  -H 'Content-Type: application/json' \
  --data '{"op":"dot","args":[[1,2],[3,4]]}'
~~~

Expect the catalog, a result of **7.5**, and a result of **11**. Quote the GET URL so the shell does not interpret its ampersands. The native C++ server uses `cpp-httplib`, not Node's web server. Stop it with **Ctrl+C** before starting the browser release on the same port.

## Build the optional browser release

Install Emscripten on Ubuntu 24.04 with `sudo apt install emscripten`. The packaging step also needs Node.js and npm; Node.js v20.20.0 was used to test this checkout. From the repository root:

~~~bash
npm ci
emcmake cmake -S cpp -B .build/cpp-wasm -DCMAKE_BUILD_TYPE=Release
cmake --build .build/cpp-wasm
npm run build:cpp-web -- .build/cpp-wasm
PORT=3001 .build/cpp-native/tinycalc_api --web .build/cpp-wasm/tinycalc-web
~~~

Emscripten compiles the same core for the browser. The npm command packages the shared form, service worker, WebAssembly loader, and binary. The `--web` argument tells the native server where to find the packaged assets, alongside its API endpoints.

Open [http://127.0.0.1:3001/](http://127.0.0.1:3001/) and follow the [shared browser and offline checks](../common/browser.md). Local mode runs C++ as WebAssembly. API mode executes C++ on the server. You do not need to write TypeScript for either exercise.

[Previous: Test the core](02-core.md) · [Next: Add one C++ operation](04-operation.md) · [C++ track](index.md)
