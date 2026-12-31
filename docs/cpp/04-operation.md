# 4. Add one C++ operation

Create `cpp/core/operations/double_number.cpp`:

~~~cpp
#include "operation.hpp"

namespace tinycalc {

Operation make_double_number() {
    return {
        "double", "Double", "Multiplies a number by two.",
        {{"value", Kind::number}}, Kind::number, {3.0},
        [](const Arguments& args) -> Value {
            return std::get<double>(args[0]) * 2;
        },
    };
}

}
~~~

The factory name is `make_` plus the filename stem. The public ID is `double`. The core validates the argument before the calculation executes. Use a unique ID and an example that succeeds; you do not change a registry or adapter by hand.

1. Run `make -C .build` and `.build/cpp-native/tinycalc double 3`. Expect **6** and check that `help double` describes the input.
2. Restart the native server. Check `/operations` for **Double** and send `{"op":"double","args":[3]}` to `POST /calculate`. Expect a result of **6**.
3. If following the browser lesson, rerun `cmake --build .build/cpp-wasm` and `npm run build:cpp-web -- .build/cpp-wasm`, then restart the server with `--web`. Refresh API mode. In local mode accept **Update available** if the old release was cached. Calculate **Double** with **3** in both modes, then repeat in local mode after an offline reload.
4. Restore connectivity. Remove only the file you created, repeat the builds and server restart, and verify that **Double** disappears from help and from the interfaces you tested. Apply the new release in local mode so you are not testing the old cache.

**Conclusion:** One source file changed the catalog, help, validation, and operation choices throughout the app. The native and WebAssembly builds have different release steps, but neither requires a second implementation of the operation.

[Previous: Run the native API and browser](03-web.md) · [C++ track](index.md) · [Tutorial home](../index.md)
