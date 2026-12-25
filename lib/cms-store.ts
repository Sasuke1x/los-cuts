import type { DatabaseSync } from 'node:sqlite';
import {
  defaultPages,
  validatePage,
  withEditorDefaults,
  type PageDocument,
} from '../content/cms.ts';
export function cmsStore(db: DatabaseSync) {
  db.exec(
    'CREATE TABLE IF NOT EXISTS cms_pages(id TEXT PRIMARY KEY,slug TEXT UNIQUE NOT NULL,draft TEXT NOT NULL,published TEXT,version INTEGER NOT NULL DEFAULT 1); CREATE TABLE IF NOT EXISTS cms_history(id INTEGER PRIMARY KEY,page TEXT NOT NULL,document TEXT NOT NULL,at INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS cms_assets(id TEXT PRIMARY KEY,mime TEXT NOT NULL,alt TEXT NOT NULL)',
  );
  const insert = db.prepare(
    'INSERT OR IGNORE INTO cms_pages(id,slug,draft,published) VALUES (?,?,?,?)',
  );
  for (const page of defaultPages) {
    const json = JSON.stringify(validatePage(page));
    insert.run(page.id, page.slug, json, json);
  }
  function get(id: string, published = false) {
    const row = db.prepare('SELECT * FROM cms_pages WHERE id=?').get(id);
    if (!row || (published && !row.published)) return null;
    return {
      changed: row.draft !== row.published,
      document: withEditorDefaults(
        JSON.parse(
          String(published ? row.published : row.draft),
        ) as PageDocument,
      ),
      version: Number(row.version),
      published: !!row.published,
    };
  }
  function save(value: unknown, version: number, publish = false) {
    const page = validatePage(value);
    db.exec('BEGIN IMMEDIATE');
    try {
      const old = db.prepare('SELECT * FROM cms_pages WHERE id=?').get(page.id);
      if (old ? Number(old.version) !== version : version !== 0)
        throw Error(
          'This page changed in another window. Reload before saving.',
        );
      const json = JSON.stringify(page);
      if (publish && old?.published)
        db.prepare(
          'INSERT INTO cms_history(page,document,at) VALUES (?,?,?)',
        ).run(page.id, String(old.published), Date.now());
      if (old)
        db.prepare(
          'UPDATE cms_pages SET draft=?,published=?,version=version+1 WHERE id=?',
        ).run(json, publish ? json : old.published, page.id);
      else
        db.prepare(
          'INSERT INTO cms_pages(id,slug,draft,published,version) VALUES (?,?,?,?,1)',
        ).run(page.id, page.slug, json, publish ? json : null);
      db.prepare(
        'DELETE FROM cms_history WHERE page=? AND id NOT IN (SELECT id FROM cms_history WHERE page=? ORDER BY id DESC LIMIT 20)',
      ).run(page.id, page.id);
      db.exec('COMMIT');
      return get(page.id)!;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  return {
    get,
    save,
    list: () =>
      db
        .prepare('SELECT id FROM cms_pages ORDER BY rowid')
        .all()
        .map((r) => get(String(r.id))!),
    history: (id: string) =>
      db
        .prepare('SELECT id,at FROM cms_history WHERE page=? ORDER BY id DESC')
        .all(id),
    restore: (id: string, revision: number, version: number) => {
      const row = db
        .prepare('SELECT document FROM cms_history WHERE id=? AND page=?')
        .get(revision, id);
      if (!row) throw Error('That version is unavailable.');
      return save(
        withEditorDefaults(JSON.parse(String(row.document))),
        version,
      );
    },
  };
}
