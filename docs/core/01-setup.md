# 1. Set up and build the project

Use an Ubuntu terminal from the root of your TinyCalc checkout. The project has been tested with Node.js v20.20.0. If you already use nvm, run `nvm install 20.20.0` and `nvm use 20.20.0` before installing the project dependencies.

~~~bash
node -v
npm ci
npm run build
~~~

The checkout already includes the package and compiler configuration. You do not need to run `npm init` or `npx tsc --init`.

## What does the build do?

1. The `build` script in `package.json` runs `tsc -p tsconfig.build.json && node .build/build.js`.
2. The compiled build script discovers operation files and generates `src/core/catalog.generated.ts`.
3. The script compiles the app and the service worker with their respective TypeScript configurations, validates the catalog, and assembles the release in `dist/`.

Use `npm run build`, not a separate `npx tsc`. The compiler alone does not discover operations or package the offline assets. Developers maintain the source and configuration, not the generated catalog or release.

[Next: Understand the arithmetic core](02-implement.md) · [TypeScript track](../typescript/index.md)
