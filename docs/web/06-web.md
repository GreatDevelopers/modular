# 6. Compare the local and API-backed web GUIs

Keep the server from [the API lesson](../api/05-api.md) running. Open either calculator in your browser, using the same port as in that lesson.

| Mode | Address | Where calculation runs |
| --- | --- | --- |
| Local calculator | [http://127.0.0.1:3000/](http://127.0.0.1:3000/) | In the browser, using the compiled core and generated catalog. |
| API calculator | [http://127.0.0.1:3000/?mode=api](http://127.0.0.1:3000/?mode=api) | On the server. The page reads `GET /operations` and submits to `POST /calculate`. |

In both modes, select **Subtract** first so the GUI can generate its fields. Enter **10** and **2.5**, then click **Calculate**. Both modes show **7.5**.

Open the browser's **Network** panel and calculate again. API mode sends a calculation request; local mode does not. The next lesson shows how the local calculator can also reload offline.

[Previous: Call the core over HTTP](../api/05-api.md) · [Next: Install and use offline](07-pwa.md) · [Tutorial index](../index.md)
