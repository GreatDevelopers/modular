# TypeScript track

Follow the original TinyCalc implementation from its typed operation definitions to the browser. You will build and test one core, then use it through the CLI, HTTP API, and offline web app.

## Project layout

- `src/core/`: operation definitions, shared validation, and the generated catalog.
- `src/cli.ts`, `src/api.ts`, and `src/web.ts`: the TypeScript interfaces.
- `web/` and `src/sw.ts`: browser assets and the offline service worker.
- `scripts/build.ts`: discovery, compilation, and release assembly. Generated output goes to `dist/`.

## Lessons

1. [Set up and build the project](../core/01-setup.md).
2. [Understand the arithmetic core](../core/02-implement.md).
3. [Verify the core independently](../core/03-verify.md).
4. [Use the core from the terminal](../cli/04-cli.md).
5. [Call the core over HTTP](../api/05-api.md).
6. [Compare local and API-backed calculation](../web/06-web.md).
7. [Install TinyCalc and use it offline](../web/07-pwa.md).
8. [Add one operation file, then rebuild](../core/08-registry.md).

The last lesson is the design test: a new TypeScript operation should appear in the interfaces without editing them. See [the shared design](../common/design.md) for why that works.

[Tutorial home](../index.md)
