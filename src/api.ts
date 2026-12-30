import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import process from 'node:process';
import { operations } from './core/catalog.generated.js';
import type { Operation, OperationInfo } from './core/contract.js';
import { evaluate } from './core/evaluate.js';

const host = '127.0.0.1';
const port = Number(process.env.PORT || '3000');
const maxBodyBytes = 4096;

// Resolve only the URLs in the generated release, not arbitrary request paths.
const routes = JSON.parse(await readFile(new URL('./web-assets.json', import.meta.url), 'utf8')) as {
  path: string;
  file: string;
  contentType: string;
}[];
const webAssets = new Map(await Promise.all(routes.map(async ({ path, file, contentType }) =>
  [path, { content: await readFile(new URL(file, import.meta.url)), contentType }] as const)));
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

function operationInfo(operation: Operation): OperationInfo {
  const { id, label, description, inputs, output, example } = operation;
  return { id, label, description, inputs, output, example };
}

function calculate(response: ServerResponse, op: unknown, args: unknown) {
  try {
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
    response.setHeader('Cache-Control', 'no-cache');
    response.writeHead(200, { 'Content-Type': asset.contentType });
    response.end(asset.content);
    return;
  }

  if (request.method === 'GET' && path === '/operations') {
    sendJson(response, 200, operations.map(operationInfo));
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
      calculate(response, undefined, undefined);
      return;
    }

    if (lists[0] !== undefined) {
      calculate(response, names[0], parseArgumentList(lists[0]));
      return;
    }

    // Keep the original two-number query format working.
    const readNumber = (key: string) => {
      const values = query.getAll(key);
      const [value] = values;
      return values.length === 1 && value?.trim() ? Number(value) : NaN;
    };
    calculate(response, names[0], [readNumber('a'), readNumber('b')]);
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
    calculate(response, undefined, undefined);
    return;
  }

  const args = 'args' in payload
    ? payload.args
    : ['a' in payload ? payload.a : undefined, 'b' in payload ? payload.b : undefined];
  calculate(response, payload.op, args);
});

server.listen(port, host, () => {
  console.log('TinyCalc API listening on http://%s:%d', host, port);
});

