# Shared browser and offline checks

Follow these checks after starting the server from your track. Use the address and port given in that lesson. The root URL opens the **Local calculator**; appending `?mode=api` opens the **API calculator**.

## Compare the two modes

1. Open the local calculator. Select **Subtract**, enter **10** and **2.5**, and click **Calculate**. Expect **7.5**.
2. Switch to **API calculator** and repeat. Expect the same result.
3. In browser DevTools, open **Network**, then calculate again in both modes. API mode loads the catalog from `GET /operations` and submits to `POST /calculate`. Local mode does not send a calculation request.

## Verify an offline reload in Chrome

1. Go back to the local calculator while online. In DevTools, open **Application → Service Workers** and wait for the service worker to activate. Use Chrome's install action if you want to run TinyCalc in its own window.
2. In DevTools → **Network**, select **Offline** and reload normally.
3. Repeat the calculation and expect **7.5**. The installed app and the browser page use the cached local calculator; the API mode still needs the server.
4. Restore the network setting before continuing.

Return to the lesson you came from to continue your track. Local mode uses the browser assets built by that track, not a second copy of the interface.

[Tutorial home](../index.md)
