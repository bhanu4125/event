import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';

const withServer = async (fn) => {
  process.env.NODE_ENV = 'test';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
};

test('GET /api/health returns 200 and security headers', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.app, 'EVENTRA API');
    assert.ok(res.headers.get('x-request-id'));
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
  });
});

test('GET /api/events/not-an-object-id returns 400 validation error', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/events/not-an-object-id`);
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });
});

test('GET /api/unknown-route returns 404 JSON', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });
});

test('GET /api/events/my-registrations requires authentication', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/events/my-registrations`);
    assert.equal(res.status, 401);
  });
});

