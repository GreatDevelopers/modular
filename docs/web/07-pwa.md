# 7. Install TinyCalc and use it offline

The PWA is the same calculator, not a separate interface. The [manifest](../../web/manifest.webmanifest) provides the app name, icons, and standalone display mode. The [service worker](../../web/sw.js) caches the HTML and JavaScript so the browser can reopen TinyCalc offline.

## Try it in Chrome

1. Run `npx tsc && node dist/api.js` in Ubuntu, then open http://127.0.0.1:3000/. Use the same port throughout if you set `PORT`.
2. While online, open DevTools → **Application → Service Workers** and wait for the worker to activate. Install TinyCalc from Chrome's install action if available.
3. In DevTools → **Network**, select **Offline**, then reload normally. Enter **10** and **2.5** and click **Subtract**. You should still get **7.5**.
4. Switch the network setting back to **Online** when finished.

The first visit needs the server. After caching, calculation stays in the browser; the HTTP API is not cached and still needs the server. Use localhost for development or HTTPS when hosting remotely.

When changing files in the app shell, update the cache version in the service worker. The replacement worker prepares its own cache, then removes the old TinyCalc cache when it activates. Close the old TinyCalc tabs or windows so the replacement can take over.

[Previous: Use the core in a browser](06-web.md) · [Tutorial index](../index.md)
