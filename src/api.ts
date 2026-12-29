import { Buffer } from 'node:buffer';
import { createServer, type ServerResponse } from 'node:http';
import { add, subtract } from './core.js';

const host = '127.0.0.1';
const port = 3000;
const maxBodyBytes = 4096;

function sendJson(
  response: ServerResponse,
  status: number,
  body: { result: number } | { error: string },
): void {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  if (request.url !== '/calculate') {
    sendJson(response, 404, { error: 'Route not found.' });
    return;
  }

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    sendJson(response, 405, { error: 'Use POST /calculate.' });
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

  const { op, a, b } = payload;
  if (op !== 'add' && op !== 'subtract') {
    sendJson(response, 400, { error: 'Operation must be add or subtract.' });
    return;
  }

  if (typeof a !== 'number' || typeof b !== 'number' ||
      !Number.isFinite(a) || !Number.isFinite(b)) {
    sendJson(response, 400, { error: 'Both operands must be finite JSON numbers.' });
    return;
  }

  const result = op === 'add' ? add(a, b) : subtract(a, b);
  if (!Number.isFinite(result)) {
    sendJson(response, 422, { error: 'Result is outside the finite number range.' });
    return;
  }

  sendJson(response, 200, { result });
});

server.listen(port, host, () => {
  console.log('TinyCalc API listening on http://127.0.0.1:3000');
});

