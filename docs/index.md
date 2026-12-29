# TinyCalc: Learning modular design

TinyCalc adds and subtracts two numbers. Keeping the arithmetic simple lets us focus on a design question: **how can several interfaces use the same logic without copying it?**

The core owns the arithmetic and checks that its operands are finite numbers. The interfaces will handle their own inputs and outputs. A terminal argument, an HTTP request, and a browser form are different ways to supply the same two numbers.

## Follow the tutorial

1. [Set up the TypeScript project](core/01-setup.md).
2. [Build the arithmetic core](core/02-implement.md).
3. [Compile and test the core in Ubuntu](core/03-verify.md).
4. [Use the core from the terminal](cli/04-cli.md).
5. [Call the core over HTTP](api/05-api.md).
6. [Use the core in a browser](web/06-web.md).

## Where the project is going

- **CLI:** A terminal command calls the core directly, with no server required.
- **HTTP API:** A server calls the same core. A separate terminal tool such as curl can send requests to it.
- **Web GUI:** A browser form imports the core directly. Addition and subtraction do not need a network request.
- **Progressive Web App (PWA):** The same web GUI will become installable and work offline once its assets are cached.

The core, CLI, HTTP API, and web GUI are implemented. PWA support is planned.
