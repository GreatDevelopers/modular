import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import process from 'node:process';
import type { Operation, OperationInfo } from '../core/operations.mjs';

const host = '127.0.0.1';
const port = Number(process.env.PORT || '3000');
const maxBodyBytes = 4096;
const registryFile = new URL('../core/operations.mjs', import.meta.url);

// Serve only the files the browser needs, not the whole project directory.
const webAssets = new Map([
  ['/core/operations.mjs', { file: registryFile, contentType: 'text/javascript; charset=utf-8' }],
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
  body: unknown,
): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

async function loadCore() {
  const source = await readFile(registryFile);
  // Import by content, so an edit is visible without restarting Node.
  return await import('data:text/javascript;base64,' + source.toString('base64')) as
    typeof import('../core/operations.mjs');
}

function operationInfo(operation: Operation): OperationInfo {
  const { id, label, description, inputs, output, example } = operation;
  return { id, label, description, inputs, output, example };
}

async function calculate(response: ServerResponse, op: unknown, args: unknown) {
  try {
    const { operations, evaluate } = await loadCore();
    const operation = operations.find(({ id }) => id === op);
    if (!operation) {
      sendJson(response, 400, {
        error: 'Unknown operation.',
        operations: operations.map(operationInfo),
      });
      return;
    }

    const outcome = evaluate(operation, args);
    if ('error' in outcome) {
      sendJson(response, outcome.kind === 'input' ? 400 : 422, {
        error: outcome.error, help: operationInfo(operation),
      });
      return;
    }

    sendJson(response, 200, outcome);
  } catch {
    sendJson(response, 500, { error: 'Could not run the operation. Check the core registry.' });
  }
}

function parseArgumentList(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}
const server = createServer(async (request, response) => {
  const target = request.url ?? '';
  const [path] = target.split('?', 1);
  const asset = path === undefined ? undefined : webAssets.get(path);
  if (request.method === 'GET' && asset) {
    try {
      let content: Buffer | string = await readFile(asset.file);
      if (path === '/sw.js') {
        const registry = await readFile(registryFile);
        const integrity = 'sha256-' + createHash('sha256').update(registry).digest('base64');
        content = content.toString().replace('__REGISTRY_INTEGRITY__', integrity);
      }
      response.setHeader('Cache-Control', 'no-cache');
      response.writeHead(200, { 'Content-Type': asset.contentType });
      response.end(content);
    } catch {
      sendJson(response, 500, { error: 'Could not load the web app. Run npx tsc and try again.' });
    }
    return;
  }

  if (request.method === 'GET' && path === '/operations') {
    try {
      const { operations } = await loadCore();
      sendJson(response, 200, operations.map(operationInfo));
    } catch {
      sendJson(response, 500, { error: 'Could not load the core registry.' });
    }
    return;
  }
  if (path !== '/calculate') {
    sendJson(response, 404, { error: 'Route not found.' });
    return;
  }

  if (request.method === 'GET') {
    const query = new URLSearchParams(target.slice(path.length));
    const names = query.getAll('op');
    const lists = query.getAll('args');
    if (names.length !== 1 || lists.length > 1) {
      await calculate(response, undefined, undefined);
      return;
    }

    if (lists[0] !== undefined) {
      await calculate(response, names[0], parseArgumentList(lists[0]));
      return;
    }

    // Keep the original two-number query format working.
    const readNumber = (key: string) => {
      const values = query.getAll(key);
      const [value] = values;
      return values.length === 1 && value?.trim() ? Number(value) : NaN;
    };
    await calculate(response, names[0], [readNumber('a'), readNumber('b')]);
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
      !('op' in payload)) {
    await calculate(response, undefined, undefined);
    return;
  }

  const args = 'args' in payload
    ? payload.args
    : ['a' in payload ? payload.a : undefined, 'b' in payload ? payload.b : undefined];
  await calculate(response, payload.op, args);
});

server.listen(port, host, () => {
  console.log('TinyCalc API listening on http://%s:%d', host, port);
});

