import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  defaultPages,
  validatePage,
  safeUrl,
  newSection,
} from '../content/cms.ts';
import { cmsStore } from '../lib/cms-store.ts';
const copy = (x) => structuredClone(x);
test('all existing pages validate and every URL field rejects executable schemes', () => {
  for (const p of defaultPages) assert.doesNotThrow(() => validatePage(p));
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,x',
    '//example.com',
    'https:\\evil.test',
    '/\\evil.test',
  ])
    assert.equal(safeUrl(url), false, url);
  for (const url of [
    '/about',
    'https://www.loscuts.com',
    'tel:+13367506291',
    'mailto:Los90@loscuts.com',
  ])
    assert.equal(safeUrl(url), true, url);
  const p = copy(defaultPages[0]);
  p.sections[0].fields.href = 'javascript:alert(1)';
  assert.throws(() => validatePage(p));
});
test('drafts remain private; publishing, ordering, restore and optimistic locking work', () => {
  const db = new DatabaseSync(':memory:');
  const store = cmsStore(db);
  const first = store.get('home');
  const draft = copy(first.document);
  draft.sections.reverse();
  draft.sections[0].visible = false;
  draft.seo.title = 'Updated title';
  store.save(draft, first.version);
  assert.notEqual(store.get('home', true).document.seo.title, 'Updated title');
  assert.throws(
    () => store.save(first.document, first.version),
    /another window/,
  );
  const saved = store.get('home');
  store.save(saved.document, saved.version, true);
  assert.equal(store.get('home', true).document.seo.title, 'Updated title');
  assert.deepEqual(
    store.get('home', true).document.sections.map((s) => s.id),
    draft.sections.map((s) => s.id),
  );
  assert.equal(store.get('home', true).document.sections[0].visible, false);
  const history = store.history('home');
  assert.equal(history.length, 1);
  store.restore('home', Number(history[0].id), store.get('home').version);
  assert.equal(store.get('home').document.seo.title, first.document.seo.title);
  assert.equal(store.get('home', true).document.seo.title, 'Updated title');
  db.close();
});
test('saved content survives database reopen without reseeding over edits', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'los-cms-'));
  try {
    let db = new DatabaseSync(path.join(dir, 'test.sqlite'));
    let store = cmsStore(db);
    let record = store.get('about');
    record.document.sections[0].fields.body = 'Carlos changed his biography.';
    store.save(record.document, record.version, true);
    db.close();
    db = new DatabaseSync(path.join(dir, 'test.sqlite'));
    store = cmsStore(db);
    assert.equal(
      store.get('about', true).document.sections[0].fields.body,
      'Carlos changed his biography.',
    );
    db.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test('new pages start private and invalid routes and section types are rejected', () => {
  const p = {
    id: 'new-page',
    name: 'New page',
    slug: '/new-page',
    seo: {
      title: 'New page',
      description: '',
      image: { src: '/og.png', alt: '' },
      noindex: false,
    },
    sections: [newSection('text', 'intro')],
  };
  const db = new DatabaseSync(':memory:');
  const store = cmsStore(db);
  store.save(p, 0);
  assert.equal(store.get(p.id, true), null);
  store.save(p, 1, true);
  assert.ok(store.get(p.id, true));
  assert.throws(() => validatePage({ ...p, slug: '/admin' }));
  assert.throws(() =>
    validatePage({
      ...p,
      sections: [{ ...p.sections[0], type: 'navigation' }],
    }),
  );
  assert.throws(() =>
    validatePage({ ...p, sections: [p.sections[0], p.sections[0]] }),
  );
  db.close();
});

test('older published pages and revisions gain editable fields without overwriting saved work', () => {
  const db = new DatabaseSync(':memory:');
  const store = cmsStore(db);
  const old = copy(store.get('items').document);
  old.sections[0].fields.name = 'Existing product name';
  delete old.sections[0].fields.unavailable;
  for (const item of old.sections[1].fields.items) delete item.image;
  const json = JSON.stringify(old);
  db.prepare('UPDATE cms_pages SET published=?,draft=? WHERE id=?').run(
    json,
    json,
    'items',
  );
  const rec = store.get('items');
  assert.equal(rec.document.sections[0].fields.name, 'Existing product name');
  assert.equal(rec.document.sections[0].fields.unavailable, 'Coming soon');
  assert.equal(rec.document.sections[1].fields.items[0].image.src, '');
  rec.document.sections[0].fields.name = 'New product name';
  const published = store.save(rec.document, rec.version, true);
  const restored = store.restore(
    'items',
    store.history('items')[0].id,
    published.version,
  );
  assert.equal(
    restored.document.sections[0].fields.name,
    'Existing product name',
  );
  assert.equal(
    store.get('items', true).document.sections[0].fields.name,
    'New product name',
  );
  db.close();
});
