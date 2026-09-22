import 'server-only';
import { database } from './gallery';
import {
  mediaSlots,
  type MediaSlot,
  type SiteMedia,
} from '../content/site-media';
export function mediaDatabase() {
  const db = database();
  db.exec(
    'CREATE TABLE IF NOT EXISTS site_media(slot TEXT PRIMARY KEY,id TEXT NOT NULL,mime TEXT NOT NULL,alt TEXT NOT NULL)',
  );
  return db;
}
export function siteMedia(): SiteMedia {
  const result = Object.fromEntries(
    Object.entries(mediaSlots).map(([key, v]) => [
      key,
      { src: v.src, alt: v.alt },
    ]),
  ) as SiteMedia;
  for (const row of mediaDatabase().prepare('SELECT * FROM site_media').all()) {
    if (String(row.slot) in result)
      result[row.slot as MediaSlot] = {
        src: row.id ? '/api/site-media/' + row.id : '',
        alt: String(row.alt),
      };
  }
  return result;
}
