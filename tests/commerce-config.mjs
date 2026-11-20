import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commerceLinks } from '../lib/commerce.ts';

const keys = ['CAPOBELLO_CHECKOUT_ENABLED','CAPOBELLO_KIT_URL','CAPOBELLO_EMAIL_ENABLED','CAPOBELLO_EMAIL_SIGNUP_URL'];
test('commerce stays unavailable until explicitly enabled with valid HTTPS destinations', () => {
  const original = Object.fromEntries(keys.map(key => [key,process.env[key]]));
  try {
    for (const key of keys) delete process.env[key];
    assert.deepEqual(commerceLinks(), {kit:null,email:null});
    process.env.CAPOBELLO_KIT_URL = 'https://example.myshopify.com/products/styling-kit';
    assert.equal(commerceLinks().kit,null);
    process.env.CAPOBELLO_CHECKOUT_ENABLED = 'true';
    assert.equal(commerceLinks().kit,process.env.CAPOBELLO_KIT_URL);
    for (const invalid of ['javascript:alert(1)','http://example.com','not a url','']) {
      process.env.CAPOBELLO_KIT_URL = invalid;
      assert.equal(commerceLinks().kit,null);
    }
    process.env.CAPOBELLO_EMAIL_ENABLED = 'true';
    process.env.CAPOBELLO_EMAIL_SIGNUP_URL = 'https://example.myshopify.com/pages/early-access';
    assert.equal(commerceLinks().email,process.env.CAPOBELLO_EMAIL_SIGNUP_URL);
    assert.equal(commerceLinks().kit,null);
  } finally {
    for (const key of keys) original[key]===undefined ? delete process.env[key] : process.env[key]=original[key];
  }
});
test('printed QR route resolves to the new page without a redirect loop', () => {
  const manifest=JSON.parse(readFileSync(new URL('../.next/routes-manifest.json',import.meta.url)));
  const redirects=manifest.redirects.filter(r=>!r.internal);
  assert.equal(redirects.find(r=>r.source==='/Capbello')?.destination,'/capobello');
  assert.ok(manifest.staticRoutes.some(r=>r.page==='/capobello'));
  assert.ok(!redirects.some(r=>new RegExp(r.regex,'i').test('/capobello')));
  assert.equal(redirects.find(r=>r.source==='/products')?.destination,'/items');
});
