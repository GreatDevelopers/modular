# 7. Install TinyCalc and use it offline

The PWA is the local calculator, not a separate mode. The manifest in `web/manifest.webmanifest` describes the app and its icons. The service worker in `src/sw.ts` caches the browser release, including the compiled operation modules. API responses are not cached.

1. With the server running, open the [Local calculator](http://127.0.0.1:3000/). Use the same port throughout if you changed it.
2. While online, open DevTools → **Application → Service Workers** and wait for the worker to activate. Use Chrome's install action if you want to open TinyCalc as an app.
3. In DevTools → **Network**, select **Offline** and reload normally. Select **Subtract**, enter **10** and **2.5**, and click **Calculate**. You should still get **7.5**.
4. Restore the online setting before continuing.

After rebuilding, restart the server to publish the new release. The build versions the worker and its offline assets automatically. Once the browser has downloaded the new release, **Update available** lets you activate it and reload. The previous cached release remains usable in the meantime.

[Previous: Compare the browser modes](06-web.md) · [Next: Add one operation file](../core/08-registry.md) · [Tutorial index](../index.md)
