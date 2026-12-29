# 7. Install TinyCalc and use it offline

The PWA is the same calculator, not a separate interface. The [manifest](../../web/manifest.webmanifest) provides the app name, icons, and standalone display mode. The [service worker](../../web/sw.js) caches the HTML and JavaScript so the browser can reopen TinyCalc offline.

## Try it in Chrome

1. Run `npx tsc && node dist/api.js` in Ubuntu, then open http://127.0.0.1:3000/. Use the same port throughout if you set `PORT`.
2. While online, open DevTools → **Application → Service Workers** and wait for the worker to activate. Install TinyCalc from Chrome's install action if available.
3. In DevTools → **Network**, select **Offline**, then reload normally. Select **Subtract**, enter **10** and **2.5**, and click **Calculate**. You should still get **7.5**.
4. Switch the network setting back to **Online** when finished.

The first visit needs the server. After caching, calculation stays in the browser; the HTTP API is not cached and still needs the server. Use localhost for development or HTTPS when hosting remotely.

Registry edits automatically generate a new worker version. When **Update available** appears, click it to activate the new cache and reload the app. For changes to other app-shell files, bump the cache version in the service worker. If upgrading from the original version with no update button, close all TinyCalc tabs and windows, then reopen the app.

[Previous: Use the core in a browser](06-web.md) · [Tutorial index](../index.md)
