# Python track: Build a modular CLI

In this standalone exercise, you will write a small Python core and a CLI, then add an operation without editing the CLI. Use only the Python standard library. The repository does not yet include a Python HTTP server, GUI, or PWA; this lesson focuses on the same core-and-adapter design at a smaller scale.

## Set up the exercise

Use Python 3.10 or newer. On Ubuntu, install it with `sudo apt install python3` if needed. Check with `python3 --version`. No packages from PyPI are needed.

Create a separate working directory, not inside the TinyCalc source tree:

~~~bash
mkdir -p ~/tinycalc-python/operations
cd ~/tinycalc-python
touch operations/__init__.py
~~~

Create the files below in that directory. `core.py` discovers and validates operations; `cli.py` handles terminal input and output. The empty `__init__.py` marks the directory that contains your operation modules.

~~~text
tinycalc-python/
  core.py
  cli.py
  operations/
    __init__.py
    subtract.py
~~~

## Build the core and CLI

Create `core.py`:

~~~python
import importlib
import math
import pkgutil

import operations


def load_operations():
    catalog = {}
    for entry in sorted(pkgutil.iter_modules(operations.__path__), key=lambda item: item.name):
        if entry.ispkg or entry.name.startswith("_"):
            continue
        module = importlib.import_module(f"operations.{entry.name}")
        spec = module.OPERATION
        if spec["id"] in catalog:
            raise ValueError(f"Duplicate operation: {spec['id']}")
        catalog[spec["id"]] = spec
    return catalog


def evaluate(operation, arguments):
    if len(arguments) != len(operation["inputs"]):
        raise ValueError(f"Expected {len(operation['inputs'])} arguments.")
    if not all(math.isfinite(value) for value in arguments):
        raise ValueError("Arguments must be finite numbers.")
    result = operation["run"](*arguments)
    if not math.isfinite(result):
        raise ValueError("Result must be a finite number.")
    return result
~~~

Discovery imports and runs trusted exercise modules. It is not a way to accept arbitrary files uploaded by users. Each public module exports an `OPERATION` description and its calculation.

Create `operations/subtract.py`:

~~~python
OPERATION = {
    "id": "subtract",
    "description": "Subtract the second number from the first.",
    "inputs": ("first", "second"),
    "run": lambda first, second: first - second,
}
~~~

Create `cli.py`:

~~~python
import argparse

from core import evaluate, load_operations


def main():
    catalog = load_operations()
    parser = argparse.ArgumentParser(description="TinyCalc")
    parser.add_argument("operation", choices=catalog)
    parser.add_argument("arguments", nargs="*", type=float)
    args = parser.parse_args()
    operation = catalog[args.operation]
    try:
        print(evaluate(operation, args.arguments))
    except ValueError as error:
        inputs = " ".join(operation["inputs"])
        parser.error(f"{error} Usage: {args.operation} {inputs}. {operation['description']}")


if __name__ == "__main__":
    main()
~~~

There is no compile step. A new CLI invocation reads the current modules. The CLI never needs a list of operation names of its own.

## Test and extend it

~~~bash
python3 cli.py --help
python3 cli.py subtract 10 2.5
python3 cli.py subtract 2.5 10
~~~

Expect to see `subtract` in help, followed by results of **7.5** and **-7.5**. Try `python3 cli.py subtract 10` and `python3 cli.py subtract inf 2.5`: both should explain the problem and exit unsuccessfully.

Now create just `operations/double_number.py`:

~~~python
OPERATION = {
    "id": "double",
    "description": "Multiply a number by two.",
    "inputs": ("value",),
    "run": lambda value: value * 2,
}
~~~

Run `python3 cli.py --help` again, then `python3 cli.py double 3`. Expect **6.0**. Delete only the example module you added and verify that `double` disappears from help. No core or CLI changes are needed.

**Conclusion:** A new operation changed the CLI's available choices without changing its logic. The [shared design lesson](../common/design.md) explains how the same separation applies to other interfaces. This exercise handles finite scalar numbers only; it does not claim vector, server, or offline browser parity.

[Tutorial home](../index.md)
