# 1. Set up the TypeScript project

Use an Ubuntu terminal with Node.js and npm available. This project has been built with Linux Node.js v20.20.0.

~~~bash
cd ~/GitHub/modular
node -v
which node
~~~

If the project files already exist, run **npm ci** to install the dependencies from the checked-in lockfile, then run `npm run build` and continue to the next lesson. The build discovers operation source files before invoking TypeScript. If you are recreating the project in an empty directory, run these commands from that directory instead:

~~~bash
mkdir -p src
npm init -y
npm install -D typescript @types/node
npm pkg set type=module
npx tsc --init
~~~

In the generated tsconfig.json, set these entries inside the existing compilerOptions object; keep the other generated settings:

~~~json
{
  "rootDir": "./src",
  "outDir": "./dist",
  "module": "nodenext",
  "strict": true,
  "verbatimModuleSyntax": true
}
~~~

The source goes in src; the compiler writes JavaScript to dist. Keep package.json, package-lock.json, and tsconfig.json in Git, but not node_modules or dist.

**Why set the package type?** With NodeNext, TypeScript uses the package type to decide how to interpret ordinary .ts files. Setting the package to ES modules lets the core use top-level exports. If you get TS1287, check that package.json contains the top-level entry `"type": "module"` rather than changing the core to CommonJS.

[Next: Build the arithmetic core](02-implement.md) · [Tutorial index](../index.md)
