import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createQuoteServer } from '../server.mjs';

test('the quote server serves the page and its calculation module', async (t) => {
  const server = await createQuoteServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const baseURL = `http://127.0.0.1:${server.address().port}`;

  const page = await fetch(baseURL);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /^text\/html/);
  assert.match(await page.text(), /from '\/quote\.mjs'/);

  const moduleResponse = await fetch(`${baseURL}/quote.mjs`);
  assert.equal(moduleResponse.status, 200);
  assert.match(moduleResponse.headers.get('content-type'), /^text\/javascript/);
  assert.match(await moduleResponse.text(), /export function calculateMonthlyPremium/);

  const missing = await fetch(`${baseURL}/missing`);
  assert.equal(missing.status, 404);
  const post = await fetch(baseURL, { method: 'POST' });
  assert.equal(post.status, 404);
});
