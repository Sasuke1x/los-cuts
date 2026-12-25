import { redirect } from 'next/navigation';
import { isGalleryEditor } from '../gallery-access';
import { cms } from '../../db/cms';
import { database, listWork } from '../../db/gallery';
import { siteMedia } from '../../db/site-media';
import { commerceLinks } from '../../lib/commerce';
import { defaultPages, sectionTypes, type ImageValue } from '../../content/cms';
import Editor from './editor';
import './editor.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Website editor | LOS CUTS',
  robots: { index: false, follow: false },
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; message?: string }>;
}) {
  if (!(await isGalleryEditor())) redirect('/admin/login');
  const query = await searchParams,
    store = cms();
  const current = store.get(query.id || 'home') || store.get('home')!;
  const pages = store.list().map(({ document, changed }) => ({
    id: document.id,
    name: document.name,
    sections: document.sections.map((s) => ({
      id: s.id,
      label: s.label || sectionTypes[s.type].label,
      words: [
        s.label,
        ...Object.entries(sectionTypes[s.type].fields).flatMap(([k, f]) =>
          document.id === 'home' &&
          s.type === 'gallery' &&
          /^(clips|category)/.test(k)
            ? []
            : [
                f.label,
                ...Object.values(f.fields || {}).map((x) => x.label),
                JSON.stringify(s.fields[k]),
              ],
        ),
      ]
        .join(' ')
        .toLowerCase()
        .replaceAll('\\n', ' '),
    })),
    changed,
  }));
  const assets: ImageValue[] = [
    ...database()
      .prepare('SELECT * FROM cms_assets ORDER BY rowid DESC')
      .all()
      .map((x) => ({ src: '/api/cms/media/' + x.id, alt: String(x.alt) })),
    ...(await listWork()).map((x) => ({ src: x.src, alt: x.title })),
  ];
  // Keep the original portraits and artwork available after a replacement.
  function collect(v: unknown) {
    if (!v || typeof v !== 'object') return;
    if ('src' in v && 'alt' in v) {
      const photo = v as ImageValue;
      if (
        photo.src.startsWith('/media/') &&
        !photo.src.startsWith('/media/gallery/work-') &&
        typeof photo.alt === 'string' &&
        !assets.some((a) => a.src === photo.src)
      )
        assets.push(photo);
      return;
    }
    Object.values(v).forEach(collect);
  }
  collect(defaultPages);
  const history = store
    .history(current.document.id)
    .map((r) => ({ id: Number(r.id), at: Number(r.at) }));
  const commerce = commerceLinks();
  return (
    <Editor
      key={current.document.id}
      initial={current}
      pages={pages}
      initialHistory={history}
      initialAssets={assets}
      message={query.message}
      media={siteMedia()}
      signupEnabled={!!commerce.email}
      shopEnabled={!!commerce.kit}
    />
  );
}
