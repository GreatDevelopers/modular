# 6. Use the core in a browser

The [web page](../../web/index.html) builds its inputs and operation list from the runtime core. Its [browser module](../../src/web.ts) reads the fields as numbers and calls the same core as the CLI and API.

From the project directory in Ubuntu:

~~~bash
npm run build && node dist/api.js
~~~

Open http://127.0.0.1:3000/ in your browser. If that port is in use, run `PORT=3001 node dist/api.js` after compiling and open http://127.0.0.1:3001/ instead.

Enter **10** and **2.5**. Select **Subtract** and click **Calculate** to see **7.5**. Select **Add** to get **12.5**.

The server delivers the HTML and compiled JavaScript. The browser imports the arithmetic module and calculates locally without calling the HTTP API. Use the browser's Network panel to confirm that calculating in local mode sends no calculation request. Next, [learn how the PWA caches those files for offline reloads](07-pwa.md).

[Previous: Call the core over HTTP](../api/05-api.md) · [Tutorial index](../index.md)
