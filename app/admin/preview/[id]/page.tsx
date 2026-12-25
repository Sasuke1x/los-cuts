import { redirect } from 'next/navigation';
import { isGalleryEditor } from '../../../gallery-access';
import PublishedPage from '../../../cms-page';
import { cms } from '../../../../db/cms';
import { WebsiteFrame } from '../../../site-shell';
import { notFound } from 'next/navigation';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Private draft preview | LOS CUTS',
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isGalleryEditor())) redirect('/admin/login');
  const { id } = await params;
  const store = cms();
  const record = store.get(id);
  if (!record) notFound();
  const site = id === 'site';
  const settings = site ? record.document : store.get('site', true)?.document;

  return (
    <>
      <div className="cms-preview-bar">
        Private saved draft · <a href={'/admin?id=' + id}>Back to editor</a>
      </div>
      {id === 'explore' ? (
        <PublishedPage id={id} draft />
      ) : (
        <WebsiteFrame
          settings={settings}
          path={site ? '/' : record.document.slug}
        >
          <PublishedPage id={site ? 'home' : id} draft={!site} />
        </WebsiteFrame>
      )}
    </>
  );
}
