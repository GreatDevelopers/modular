# 6. Use the core in a browser

The [web page](../../web/index.html) provides two number fields and two buttons. Its [browser module](../../src/web.ts) reads the fields as numbers and calls the same core as the CLI and API.

From the project directory in Ubuntu:

~~~bash
npx tsc && node dist/api.js
~~~

Open http://127.0.0.1:3000/ in your browser. If that port is in use, run `PORT=3001 node dist/api.js` after compiling and open http://127.0.0.1:3001/ instead.

Enter **10** and **2.5**. Click **Subtract** to see **7.5**, or **Add** to see **12.5**.

The server delivers the HTML and compiled JavaScript. The browser imports the arithmetic module and calculates locally without calling the HTTP API. Use the browser's Network panel to confirm that clicking either button sends no request. The page does not yet cache its files for offline reloads; that is the PWA lesson.

[Previous: Call the core over HTTP](../api/05-api.md) · [Tutorial index](../index.md)
