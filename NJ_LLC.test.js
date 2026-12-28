'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateConfig, STAGES } = require('./NJ_LLC');

test('valida los valores de configuración', () => {
  assert.deepEqual(validateConfig({ businessName: 'Ejemplo' }), { businessName: 'Ejemplo' });
  for (const value of [null, [], { businessName: '' }, { zip: 123 }]) {
    assert.throws(() => validateConfig(value));
  }
});
test('cada etapa contiene campos', () => {
  assert.deepEqual(Object.keys(STAGES), ['company', 'agent', 'member', 'contact']);
  for (const fields of Object.values(STAGES)) assert.ok(fields.length);
});
