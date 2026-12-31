# 6. Compare the local and API-backed web GUIs

Keep the server from [the API lesson](../api/05-api.md) running. Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/), substituting your chosen port if it is different.

Follow [the shared two-mode browser check](../common/browser.md#compare-the-two-modes). Both modes use the compiled TypeScript operation definitions. The local calculator imports the catalog and evaluator into the browser. The API calculator fetches operation metadata and sends the inputs to the Node server.

[Previous: Call the core over HTTP](../api/05-api.md) · [Next: Install and use offline](07-pwa.md) · [TypeScript track](../typescript/index.md)
