import 'server-only';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import seed from '../content/gallery.json';
import type { Work } from '../content/gallery-types';
let connection: DatabaseSync | undefined;
export function dataDirectory() {
  return (
    process.env.DATA_DIR ||
    process.env.RAILWAY_VOLUME_MOUNT_PATH ||
    path.join(process.cwd(), '.data')
  );
}
export function database() {
  if (connection) return connection;
  const dir = dataDirectory();
  mkdirSync(path.join(dir, 'uploads'), { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'gallery.sqlite'));
  db.exec(
    `PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS deleted_gallery_work(id TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS gallery_work(id TEXT PRIMARY KEY,src TEXT NOT NULL,title TEXT NOT NULL,categories TEXT NOT NULL,visible INTEGER NOT NULL,featured INTEGER NOT NULL,position INTEGER NOT NULL,mime TEXT); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER NOT NULL,version TEXT NOT NULL); CREATE TABLE IF NOT EXISTS login_attempts(at INTEGER NOT NULL);`,
  );
  const insert = db.prepare(
    'INSERT OR IGNORE INTO gallery_work SELECT ?,?,?,?,?,?,?,NULL WHERE NOT EXISTS (SELECT 1 FROM deleted_gallery_work WHERE id=?)',
  );
  db.exec('BEGIN');
  try {
    for (const p of seed)
      insert.run(
        p.id,
        p.src,
        p.title,
        JSON.stringify(p.categories),
        Number(p.visible),
        Number(p.featured),
        p.position,
        p.id,
      );
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  connection = db;
  return db;
}
export async function listWork(includeHidden = false): Promise<Work[]> {
  return database()
    .prepare(
      `SELECT * FROM gallery_work ${includeHidden ? '' : 'WHERE visible=1'} ORDER BY position,id`,
    )
    .all()
    .map((p) => ({
      id: String(p.id),
      src: String(p.src),
      title: String(p.title),
      categories: JSON.parse(String(p.categories)),
      visible: !!p.visible,
      featured: !!p.featured,
      position: Number(p.position),
    }));
}
export function saveWork(p: Work, mime: string | null = null) {
  database()
    .prepare(
      'INSERT INTO gallery_work VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,categories=excluded.categories,visible=excluded.visible,featured=excluded.featured,position=excluded.position',
    )
    .run(
      p.id,
      p.src,
      p.title,
      JSON.stringify(p.categories),
      Number(p.visible),
      Number(p.featured),
      p.position,
      mime,
    );
}
export function reorder(ids: string[]) {
  const db = database(),
    stmt = db.prepare('UPDATE gallery_work SET position=? WHERE id=?');
  db.exec('BEGIN IMMEDIATE');
  try {
    ids.forEach((id, i) => stmt.run(i + 1, id));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function deleteWork(id: string) {
  const db = database();
  db.exec('BEGIN');
  try {
    db.prepare('INSERT OR IGNORE INTO deleted_gallery_work(id) VALUES (?)').run(id);
    db.prepare('DELETE FROM gallery_work WHERE id=?').run(id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
