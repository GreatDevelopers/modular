# TinyCalc: Learning modular design

TinyCalc uses one arithmetic core for the CLI, HTTP API, and web GUI. Addition, subtraction, division, and dot product each live in one TypeScript file. The build discovers those files and generates a catalog that supplies operation choices, inputs, and help. Each interface handles its own input and output.

## Follow the tutorial

These lessons use the **current checkout**. Follow them in order; you do not need to recreate or delete files from earlier versions.

1. [Set up and build the project](core/01-setup.md).
2. [Understand the arithmetic core](core/02-implement.md).
3. [Verify the core independently](core/03-verify.md).
4. [Use the core from the terminal](cli/04-cli.md).
5. [Call the core over HTTP](api/05-api.md).
6. [Compare the local and API-backed web GUIs](web/06-web.md).
7. [Install TinyCalc and use it offline](web/07-pwa.md).
8. [Add one operation file, then rebuild](core/08-registry.md).
