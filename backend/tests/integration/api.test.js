import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../../src/app.js';

let server;
let baseUrl;

before(async () => {
  process.env.NODE_ENV = 'test';
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('API integration tests', () => {
  it('GET /api/health returns 200 and service metadata', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.app, 'EVENTRA API');
  });

  it('unknown routes return 404 JSON payload', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });

  it('protected endpoints reject unauthenticated requests with 401', async () => {
    const endpoints = [
      { method: 'GET', path: '/api/auth/me' },
      { method: 'GET', path: '/api/bookmarks' },
      { method: 'GET', path: '/api/notifications' },
      { method: 'POST', path: '/api/events' },
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      const body = await res.json();
      assert.equal(res.status, 401, `${ep.method} ${ep.path} should return 401`);
      assert.equal(body.success, false);
    }
  });

  it('rejects malformed JWT tokens with 401', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  it('rejects invalid ObjectId on /api/events/:id with 400', async () => {
    const res = await fetch(`${baseUrl}/api/events/not-a-mongo-id`);
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it('POST /api/auth/login returns 400 when email or password is missing', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });
});
