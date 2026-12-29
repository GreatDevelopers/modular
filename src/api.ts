import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import process from 'node:process';
import { add, subtract } from './core.js';

const host = '127.0.0.1';
const port = Number(process.env.PORT || '3000');
const maxBodyBytes = 4096;

// Serve only the files the browser needs, not the whole project directory.
const webAssets = new Map([
  ['/style/tinyCalc.css', { file: new URL('../web/style/tinyCalc.css', import.meta.url), contentType: 'text/css; charset=utf-8' }],
  ['/', { file: new URL('../web/index.html', import.meta.url), contentType: 'text/html; charset=utf-8' }],
  ['/web.js', { file: new URL('./web.js', import.meta.url), contentType: 'text/javascript; charset=utf-8' }],
  ['/core.js', { file: new URL('./core.js', import.meta.url), contentType: 'text/javascript; charset=utf-8' }],
  ['/manifest.webmanifest', { file: new URL('../web/manifest.webmanifest', import.meta.url), contentType: 'application/manifest+json' }],
  ['/sw.js', { file: new URL('../web/sw.js', import.meta.url), contentType: 'text/javascript; charset=utf-8' }],
  ['/icon-192.png', { file: new URL('../web/icon-192.png', import.meta.url), contentType: 'image/png' }],
  ['/icon-512.png', { file: new URL('../web/icon-512.png', import.meta.url), contentType: 'image/png' }],
]);

function sendJson(
  response: ServerResponse,
  status: number,
  body: { result: number } | { error: string },
): void {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

function calculate(response: ServerResponse, op: unknown, a: unknown, b: unknown): void {
  if (op !== 'add' && op !== 'subtract') {
    sendJson(response, 400, { error: 'Operation must be add or subtract.' });
    return;
  }

  if (typeof a !== 'number' || typeof b !== 'number' ||
      !Number.isFinite(a) || !Number.isFinite(b)) {
    sendJson(response, 400, { error: 'Both operands must be finite numbers.' });
    return;
  }

  const result = op === 'add' ? add(a, b) : subtract(a, b);
  if (!Number.isFinite(result)) {
    sendJson(response, 422, { error: 'Result is outside the finite number range.' });
    return;
  }

  sendJson(response, 200, { result });
}

const server = createServer(async (request, response) => {
  const target = request.url ?? '';
  const [path] = target.split('?', 1);
  const asset = path === undefined ? undefined : webAssets.get(path);
  if (request.method === 'GET' && asset) {
    try {
      const content = await readFile(asset.file);
      response.writeHead(200, { 'Content-Type': asset.contentType });
      response.end(content);
    } catch {
      sendJson(response, 500, { error: 'Could not load the web app. Run npx tsc and try again.' });
    }
    return;
  }

  if (path !== '/calculate') {
    sendJson(response, 404, { error: 'Route not found.' });
    return;
  }

  if (request.method === 'GET') {
    const query = new URLSearchParams(target.slice(path.length));
    const [op] = query.getAll('op');
    const [a] = query.getAll('a');
    const [b] = query.getAll('b');

    if (op === undefined || a === undefined || b === undefined ||
        query.getAll('op').length !== 1 || query.getAll('a').length !== 1 ||
        query.getAll('b').length !== 1) {
      sendJson(response, 400, { error: 'Provide op, a, and b once each.' });
      return;
    }

    // An empty query parameter is not a numeric zero.
    calculate(response, op, a.trim() === '' ? NaN : Number(a), b.trim() === '' ? NaN : Number(b));
    return;
  }


  if (request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST');
    sendJson(response, 405, { error: 'Use GET or POST /calculate.' });
    return;
  }

  let payload: unknown;
  try {
    const chunks: Buffer[] = [];
    let bytes = 0;
    // Keep the connection alive long enough to send a 413 before closing it.
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      bytes += chunk.length;
      if (bytes > maxBodyBytes) {
        response.setHeader('Connection', 'close');
        sendJson(response, 413, { error: 'Request body is too large.' });
        return;
      }
      chunks.push(chunk);
    }
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    if (!response.destroyed) {
      sendJson(response, 400, { error: 'Request body must be valid JSON.' });
    }
    return;
  }

  if (payload === null || typeof payload !== 'object' ||
      !('op' in payload) || !('a' in payload) || !('b' in payload)) {
    sendJson(response, 400, { error: 'Provide op, a, and b.' });
    return;
  }

  calculate(response, payload.op, payload.a, payload.b);
});

server.listen(port, host, () => {
  console.log('TinyCalc API listening on http://%s:%d', host, port);
});

