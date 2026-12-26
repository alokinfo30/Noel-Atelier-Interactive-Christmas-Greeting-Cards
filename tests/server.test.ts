import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server.ts';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('server sets security headers, hides X-Powered-By, and blocks unknown /api routes', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(res.headers.get('permissions-policy')?.includes('microphone=(self)'));
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });
});

test('POST /api/shorten-url rejects SSRF targets, malformed JSON, and oversized payloads', async () => {
  await withServer(async (baseUrl) => {
    const badUrls = [
      'http://127.0.0.1/secret',
      'http://169.254.169.254/latest/meta-data/',
      'http://10.0.0.5/internal',
      'http://localhost:3000/',
      'file:///etc/passwd',
      'javascript:alert(1)',
    ];

    for (const url of badUrls) {
      const res = await fetch(`${baseUrl}/api/shorten-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      assert.equal(res.status, 400, `Expected 400 for SSRF URL: ${url}`);
    }

    // Malformed JSON
    const badJson = await fetch(`${baseUrl}/api/shorten-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(badJson.status, 400);

    // Oversized JSON (> 16kb)
    const hugeBody = JSON.stringify({ url: 'https://example.com/' + 'a'.repeat(20_000) });
    const tooBig = await fetch(`${baseUrl}/api/shorten-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: hugeBody,
    });
    assert.equal(tooBig.status, 413);
  });
});

test('POST /api/shorten-url enforces sliding-window rate limiting', async () => {
  await withServer(async (baseUrl) => {
    let saw429 = false;
    for (let i = 0; i < 18; i += 1) {
      const res = await fetch(`${baseUrl}/api/shorten-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'http://127.0.0.1/' }),
      });
      if (res.status === 429) {
        saw429 = true;
        break;
      }
    }
    assert.equal(saw429, true, 'Expected rate limiter to trigger HTTP 429');
  });
});
