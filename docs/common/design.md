# The design shared by all tracks

**The core defines what a calculation means. An interface defines how a user asks for it.**

An operation describes its ID, inputs, and meaning, and provides the calculation. The catalog lists available operations. The evaluator checks the input before running an operation; individual operations enforce their own rules, such as rejecting a zero divisor.

The CLI turns text into arguments. An HTTP adapter reads a request and chooses a status code. A browser form turns typed input into values and displays a result. None of those adapters should implement subtraction separately.

Try writing down these two cases before touching an interface:

- `subtract` with inputs `10` and `2.5` returns `7.5`. Reversing the inputs changes the answer.
- `divide` with inputs `10` and `0` fails with a useful error. The core decides it is invalid; the CLI, API, and browser may present that error differently.

Build-time discovery (TypeScript and C++) means a source change takes effect after a build. The Python exercise loads an operation module when a command starts. In either case, adding an operation that fits the existing contract should not require changing adapter code. Adding a new kind of input or interaction may require extending that contract.

[Tutorial home](../index.md)
