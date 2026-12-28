'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { allowedUrl, checkHost } = require('./browser');

test('solo permite HTTPS en el dominio autorizado', () => {
  assert.equal(allowedUrl('https://example.com/path', ['example.com']).hostname, 'example.com');
  for (const url of ['http://example.com', 'https://example.com.evil.test',
    'https://user:pass@example.com', 'https://example.com:8443']) {
    assert.throws(() => allowedUrl(url, ['example.com']));
  }
});
test('rechaza redirecciones a otros dominios', async () => {
  await assert.rejects(checkHost({ url: () => 'https://other.test' }, ['example.com']));
});
