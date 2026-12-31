# 1. Install tools and build native TinyCalc

On Ubuntu 24.04, install the native compiler, CMake, Make, and the JSON and HTTP development packages:

~~~bash
sudo apt update
sudo apt install build-essential cmake nlohmann-json3-dev pkg-config libcpp-httplib-dev curl
~~~

From the repository root:

~~~bash
mkdir -p .build
cd .build
cmake ..
make
cd ..
~~~

CMake reads the root project and generates the Makefiles. Make builds the shared C++ core, CLI, and HTTP API. The binaries are `.build/cpp-native/tinycalc` and `.build/cpp-native/tinycalc_api`. Building does not start the server.

After configuring, run `make cli` or `make api` **inside** the build directory to build just that interface and the dependencies it needs. Run plain `make` for both. If you only want the CLI and do not have the HTTP dependencies, configure with `cmake -DTINYCALC_BUILD_API=OFF ..`. CMake remembers this setting; switch it back to `ON` to enable the API target again. The CLI still needs the JSON headers.

~~~bash
.build/cpp-native/tinycalc help
.build/cpp-native/tinycalc subtract 10 2.5
~~~

The first command lists the operations; the second prints **7.5**. No Node.js or Emscripten is involved.

[Next: Inspect and test the C++ core](02-core.md) · [C++ track](index.md)
