# 7. Install TinyCalc and use it offline

With the server running, follow [the shared Chrome offline check](../common/browser.md#verify-an-offline-reload-in-chrome). Use the local calculator on the port you already chose.

The manifest in `web/manifest.webmanifest` describes the installable app. The service worker in `src/sw.ts` caches the release, including the compiled TypeScript operation modules. API responses are not cached.

After rebuilding, restart the server to publish the new release. Once the browser has downloaded it, **Update available** lets you activate it and reload. The previous cached release remains usable in the meantime.

[Previous: Compare the browser modes](06-web.md) · [Next: Add one operation file](../core/08-registry.md) · [TypeScript track](../typescript/index.md)
