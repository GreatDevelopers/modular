# 2. Inspect and test the C++ core

Open `cpp/core/operation.hpp` and `cpp/core/operations/add.cpp`. An operation describes its inputs and output, includes an example, and provides a function that performs the calculation. The value type holds either a number or a vector. The evaluator checks the argument count and types before the operation accesses those values.

CMake discovers source files in the operations directory and generates explicit calls to their factory functions. The CLI then uses the resulting catalog to look up operations and display help. There is no hand-maintained list in the CLI. Read [the shared design lesson](../common/design.md) for the boundary between the evaluator and its adapters.

From the repository root:

~~~bash
ctest --test-dir .build --output-on-failure
.build/cpp-native/tinycalc help divide
.build/cpp-native/tinycalc dot '[1,2]' '[3,4]'
~~~

The tests check arithmetic, errors, and duplicate operation IDs. The CLI shows division help and prints **11** for the dot product. Try `.build/cpp-native/tinycalc divide 10 0`; it should report the error, show operation help, and exit unsuccessfully.

[Previous: Build the native programs](01-native.md) · [Next: Run the API and browser](03-web.md) · [C++ track](index.md)
